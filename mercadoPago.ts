import { Router } from 'express';

// ---------------------------------------------------------------------------
// Assinatura mensal pelo Mercado Pago (cartão de crédito)
//
// Secrets / variáveis de ambiente:
//   MERCADOPAGO_ACCESS_TOKEN  -> obrigatório (Access Token de produção, APP_USR-...)
//   PRECO_MENSAL              -> opcional, valor da mensalidade em reais (padrão 15)
//   DIAS_GRATIS               -> opcional, dias de teste grátis (padrão 7)
//   APP_URL                   -> endereço do site (o AI Studio já preenche sozinho)
//
// Como funciona:
// - Com teste grátis: a pessoa cadastra o cartão no Mercado Pago hoje e a
//   primeira cobrança acontece só depois dos dias grátis. Depois, todo mês.
// - Sem teste: a primeira cobrança acontece na hora. Depois, todo mês.
// - O acesso só é liberado se a assinatura estiver "authorized" no Mercado Pago
//   e a última cobrança não estiver recusada. Se o pagamento falhar ou a
//   assinatura for cancelada/pausada, o app bloqueia.
// ---------------------------------------------------------------------------

const MP_API = 'https://api.mercadopago.com';

const precoMensal = () => {
  const valor = Number(String(process.env.PRECO_MENSAL ?? '15').replace(',', '.'));
  return Number.isFinite(valor) && valor > 0 ? Math.round(valor * 100) / 100 : 15;
};

const diasGratis = () => {
  const dias = parseInt(process.env.DIAS_GRATIS ?? '7', 10);
  return Number.isFinite(dias) && dias >= 0 ? dias : 7;
};

const formatarPreco = (valor: number) =>
  valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

async function mp(path: string, init: RequestInit = {}) {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) throw Object.assign(new Error('not_configured'), { status: 503 });

  const res = await fetch(`${MP_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const body: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('[Mercado Pago]', init.method || 'GET', path, res.status, JSON.stringify(body));
    throw Object.assign(new Error(body?.message || `HTTP ${res.status}`), { status: res.status, body });
  }
  return body;
}

const normalizarEmail = (email: unknown) => String(email ?? '').trim().toLowerCase();

// Procura assinaturas anteriores desse e-mail (para não dar teste grátis de novo
// e para recuperar a assinatura quando a pessoa entra em outro aparelho).
async function buscarAssinaturas(email: string): Promise<any[]> {
  try {
    const data = await mp(
      `/preapproval/search?external_reference=${encodeURIComponent(email)}&limit=50`,
    );
    const lista: any[] = Array.isArray(data?.results) ? data.results : [];
    return lista.filter((a) => normalizarEmail(a?.external_reference) === email);
  } catch {
    return [];
  }
}

// Verifica se a última cobrança dessa assinatura foi recusada.
async function ultimaCobrancaRecusada(preapprovalId: string): Promise<boolean> {
  try {
    const data = await mp(
      `/authorized_payments/search?preapproval_id=${encodeURIComponent(preapprovalId)}&limit=50`,
    );
    const lista: any[] = Array.isArray(data?.results) ? data.results : [];
    const cobradas = lista
      .filter((p) => p?.status !== 'scheduled')
      .sort(
        (a, b) =>
          new Date(b?.date_created || b?.debit_date || 0).getTime() -
          new Date(a?.date_created || a?.debit_date || 0).getTime(),
      );
    const ultima = cobradas[0];
    if (!ultima) return false;
    const statusPagamento = ultima?.payment?.status;
    return (
      ultima.status === 'recycling' ||
      ultima.status === 'cancelled' ||
      statusPagamento === 'rejected' ||
      statusPagamento === 'cancelled'
    );
  } catch {
    // Se não der para consultar as cobranças, vale o status da assinatura.
    return false;
  }
}

function avaliarAssinatura(assinatura: any, recusada: boolean) {
  const status = String(assinatura?.status || '');
  const ativo = status === 'authorized' && !recusada;

  let mensagem = '';
  if (status === 'pending') {
    mensagem = 'Sua assinatura ainda não foi concluída. Finalize o cadastro do cartão no Mercado Pago.';
  } else if (status === 'paused') {
    mensagem = 'Sua assinatura está pausada. Reative para continuar usando o app.';
  } else if (status === 'cancelled') {
    mensagem = 'Sua assinatura foi cancelada ou o pagamento não foi aprovado. Assine novamente para continuar.';
  } else if (recusada) {
    mensagem = 'O pagamento da sua mensalidade foi recusado. Atualize o cartão para continuar usando o app.';
  }

  return {
    ativo,
    status,
    id: assinatura?.id,
    proximaCobranca: assinatura?.next_payment_date || null,
    valor: assinatura?.auto_recurring?.transaction_amount ?? null,
    mensagem,
  };
}

export const assinaturaRouter = Router();

// Preço e configuração para mostrar na tela
assinaturaRouter.get('/config', (_req, res) => {
  const preco = precoMensal();
  res.json({
    configurado: Boolean(process.env.MERCADOPAGO_ACCESS_TOKEN),
    preco,
    precoFormatado: formatarPreco(preco),
    diasGratis: diasGratis(),
  });
});

// Cria a assinatura e devolve o link do Mercado Pago para a pessoa cadastrar o cartão
assinaturaRouter.post('/criar', async (req, res) => {
  const email = normalizarEmail(req.body?.email);
  const querTeste = Boolean(req.body?.testeGratis);

  if (!email || !email.includes('@')) {
    return res.status(400).json({ ok: false, mensagem: 'E-mail inválido.' });
  }
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return res.status(503).json({ ok: false, mensagem: 'Pagamento indisponível no momento. Tente mais tarde.' });
  }

  try {
    // Teste grátis só para quem nunca teve assinatura com esse e-mail
    const anteriores = querTeste ? await buscarAssinaturas(email) : [];
    const jaTeveAssinatura = anteriores.some((a) => a?.status && a.status !== 'pending');
    const dias = querTeste && !jaTeveAssinatura ? diasGratis() : 0;

    const appUrl = (process.env.APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const inicio = new Date(Date.now() + (dias > 0 ? dias * 86_400_000 : 5 * 60_000));
    const preco = precoMensal();

    const assinatura = await mp('/preapproval', {
      method: 'POST',
      body: JSON.stringify({
        reason: 'Planta SOS - Assinatura mensal',
        external_reference: email,
        payer_email: email,
        back_url: `${appUrl}/?assinatura=retorno`,
        status: 'pending',
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          start_date: inicio.toISOString(),
          transaction_amount: preco,
          currency_id: 'BRL',
        },
      }),
    });

    res.json({
      ok: true,
      id: assinatura.id,
      link: assinatura.init_point,
      diasGratis: dias,
      testeNegado: querTeste && dias === 0,
    });
  } catch (err: any) {
    res.status(502).json({
      ok: false,
      mensagem: 'Não foi possível iniciar a assinatura no Mercado Pago. Tente novamente em instantes.',
    });
  }
});

// Verifica se a assinatura está ativa (chamado ao abrir o app e periodicamente)
assinaturaRouter.post('/status', async (req, res) => {
  const email = normalizarEmail(req.body?.email);
  const id = String(req.body?.id ?? '').trim();

  if (!email) return res.status(400).json({ ativo: false, mensagem: 'E-mail não informado.' });
  if (!process.env.MERCADOPAGO_ACCESS_TOKEN) {
    return res.status(503).json({ ativo: false, configurado: false, mensagem: 'Pagamento indisponível no momento.' });
  }

  try {
    let assinatura: any = null;

    if (id) {
      try {
        assinatura = await mp(`/preapproval/${encodeURIComponent(id)}`);
      } catch {
        assinatura = null;
      }
      // A assinatura precisa ser deste e-mail
      if (assinatura && normalizarEmail(assinatura.external_reference) !== email) {
        assinatura = null;
      }
    }

    // Sem id (outro aparelho) ou id inválido: procura pelo e-mail
    if (!assinatura || assinatura.status !== 'authorized') {
      const lista = await buscarAssinaturas(email);
      const autorizada = lista.find((a) => a?.status === 'authorized');
      if (autorizada) assinatura = autorizada;
      else if (!assinatura && lista.length) assinatura = lista[0];
    }

    if (!assinatura) {
      return res.json({ ativo: false, status: 'none', mensagem: '' });
    }

    const recusada =
      assinatura.status === 'authorized' ? await ultimaCobrancaRecusada(String(assinatura.id)) : false;

    res.json(avaliarAssinatura(assinatura, recusada));
  } catch {
    res.status(502).json({ ativo: false, erroTemporario: true, mensagem: 'Não foi possível verificar sua assinatura agora.' });
  }
});
