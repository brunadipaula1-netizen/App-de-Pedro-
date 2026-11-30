import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CreditCard, ShieldCheck, Sparkles, Loader2, AlertTriangle, ExternalLink, LogOut, CheckCircle2 } from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';

// ---------------------------------------------------------------------------
// Protege o app: só mostra o conteúdo (children) se a assinatura do Mercado
// Pago estiver ativa. Caso contrário, mostra a tela para assinar.
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'planta_sos_assinatura_v1';
const RECHECAR_A_CADA_MS = 6 * 60 * 60 * 1000; // 6 horas
const TOLERANCIA_SEM_INTERNET_MS = 3 * 24 * 60 * 60 * 1000; // 3 dias

interface Salvo {
  id?: string;
  email?: string;
  ultimoOk?: number;
}

const lerSalvo = (): Salvo => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  } catch {
    return {};
  }
};
const gravarSalvo = (dados: Salvo) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...lerSalvo(), ...dados }));
  } catch {}
};

interface Config {
  configurado: boolean;
  preco: number;
  precoFormatado: string;
  diasGratis: number;
}

interface AssinaturaGateProps {
  email: string;
  onSair?: () => void;
  children: React.ReactNode;
}

type Fase = 'verificando' | 'ativo' | 'escolher' | 'aguardando';

export const AssinaturaGate: React.FC<AssinaturaGateProps> = ({ email, onSair, children }) => {
  const [fase, setFase] = useState<Fase>('verificando');
  const [config, setConfig] = useState<Config | null>(null);
  const [mensagem, setMensagem] = useState<string>('');
  const [erro, setErro] = useState<string>('');
  const [carregando, setCarregando] = useState(false);
  const [linkPendente, setLinkPendente] = useState<string>('');
  const ultimaChecagem = useRef(0);

  const verificar = useCallback(
    async (silencioso = false) => {
      ultimaChecagem.current = Date.now();
      if (!silencioso) setFase((f) => (f === 'ativo' ? f : 'verificando'));
      const salvo = lerSalvo();
      const id = salvo.email === email.toLowerCase() ? salvo.id : undefined;

      try {
        const res = await fetch('/api/assinatura/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, id }),
        });
        const data = await res.json().catch(() => ({}));

        if (data.ativo) {
          gravarSalvo({ id: data.id, email: email.toLowerCase(), ultimoOk: Date.now() });
          setMensagem('');
          setFase('ativo');
          return true;
        }

        if (data.erroTemporario && salvo.ultimoOk && Date.now() - salvo.ultimoOk < TOLERANCIA_SEM_INTERNET_MS) {
          setFase('ativo');
          return false;
        }

        setMensagem(data.mensagem || '');
        setFase((f) => (f === 'aguardando' ? f : 'escolher'));
        return false;
      } catch {
        // Sem internet: deixa usar por alguns dias se a última checagem foi ok
        if (salvo.ultimoOk && Date.now() - salvo.ultimoOk < TOLERANCIA_SEM_INTERNET_MS) {
          setFase('ativo');
        } else {
          setMensagem('Não foi possível verificar sua assinatura. Confira sua internet e tente novamente.');
          setFase((f) => (f === 'aguardando' ? f : 'escolher'));
        }
        return false;
      }
    },
    [email],
  );

  // Carrega preço e verifica ao abrir
  useEffect(() => {
    fetch('/api/assinatura/config')
      .then((r) => r.json())
      .then(setConfig)
      .catch(() => {});

    // Voltando do Mercado Pago: ?assinatura=retorno&preapproval_id=...
    const params = new URLSearchParams(window.location.search);
    const idRetorno = params.get('preapproval_id');
    if (idRetorno) gravarSalvo({ id: idRetorno, email: email.toLowerCase() });
    if (params.has('assinatura') || idRetorno) {
      window.history.replaceState({}, '', window.location.pathname);
    }

    verificar();
  }, [verificar, email]);

  // Revalida de tempos em tempos e quando a pessoa volta para a aba
  useEffect(() => {
    const intervalo = setInterval(() => verificar(true), RECHECAR_A_CADA_MS);
    const aoFocar = () => {
      const espera = fase === 'aguardando' ? 3_000 : RECHECAR_A_CADA_MS;
      if (Date.now() - ultimaChecagem.current > espera) verificar(true);
    };
    window.addEventListener('focus', aoFocar);
    return () => {
      clearInterval(intervalo);
      window.removeEventListener('focus', aoFocar);
    };
  }, [verificar, fase]);

  // Enquanto aguarda o Mercado Pago, verifica a cada 5 segundos (por até 15 min)
  useEffect(() => {
    if (fase !== 'aguardando') return;
    const inicio = Date.now();
    const t = setInterval(() => {
      if (Date.now() - inicio > 15 * 60 * 1000) return clearInterval(t);
      verificar(true);
    }, 5_000);
    return () => clearInterval(t);
  }, [fase, verificar]);

  const assinar = async (testeGratis: boolean) => {
    setErro('');
    setCarregando(true);
    try {
      const res = await fetch('/api/assinatura/criar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, testeGratis }),
      });
      const data = await res.json().catch(() => ({}));
      if (!data.ok || !data.link) {
        setErro(data.mensagem || 'Não foi possível abrir o pagamento. Tente novamente.');
        return;
      }
      gravarSalvo({ id: data.id, email: email.toLowerCase() });
      setLinkPendente(data.link);
      if (data.testeNegado) {
        setMensagem('Este e-mail já usou o teste grátis. A cobrança será feita ao concluir a assinatura.');
      } else {
        setMensagem('');
      }
      setFase('aguardando');
      const aba = window.open(data.link, '_blank');
      if (!aba) window.location.href = data.link;
    } catch {
      setErro('Erro de conexão. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  if (fase === 'ativo') return <>{children}</>;

  const preco = config?.precoFormatado || 'R$ 15,00';
  const dias = config?.diasGratis ?? 7;

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#1F4D3A] flex flex-col justify-center py-8 px-4">
      <div className="max-w-md w-full mx-auto space-y-5">
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <PlantaSosLogo size={48} variant="vertical" showTagline={false} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold">
            {fase === 'aguardando' ? 'Conclua sua assinatura' : 'Ative sua assinatura'}
          </h1>
          <p className="text-xs sm:text-sm text-[#1F4D3A]/75">
            Conta: <strong>{email}</strong>
          </p>
        </div>

        {fase === 'verificando' && (
          <div className="bg-white rounded-3xl border border-[#E8DFC9] p-8 flex flex-col items-center space-y-3 shadow-sm">
            <Loader2 className="w-7 h-7 animate-spin text-[#6B8F6B]" />
            <p className="text-sm">Verificando sua assinatura...</p>
          </div>
        )}

        {(mensagem || erro) && fase !== 'verificando' && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl flex items-start space-x-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{erro || mensagem}</span>
          </div>
        )}

        {config && !config.configurado && fase === 'escolher' && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl">
            Pagamento indisponível no momento. Tente novamente mais tarde.
          </div>
        )}

        {fase === 'escolher' && (
          <div className="bg-white rounded-3xl border border-[#E8DFC9] p-6 space-y-4 shadow-sm">
            {dias > 0 && (
              <button
                type="button"
                onClick={() => assinar(true)}
                disabled={carregando}
                className="w-full text-left p-4 rounded-2xl border-2 border-[#1F4D3A] bg-emerald-50/60 hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center space-x-2 font-bold text-sm">
                  <Sparkles className="w-4 h-4 text-[#C45A3C]" />
                  <span>{dias} dias grátis</span>
                </div>
                <p className="text-xs mt-1 text-[#1F4D3A]/80">
                  Cadastre seu cartão hoje e não pague nada agora. A primeira cobrança de <strong>{preco}</strong> é
                  feita no {dias + 1}º dia e depois todo mês. Cancele quando quiser.
                </p>
              </button>
            )}

            <button
              type="button"
              onClick={() => assinar(false)}
              disabled={carregando}
              className="w-full text-left p-4 rounded-2xl border border-[#E8DFC9] hover:bg-[#FAF7F0] transition-colors cursor-pointer disabled:opacity-60"
            >
              <div className="flex items-center space-x-2 font-bold text-sm">
                <CreditCard className="w-4 h-4 text-[#6B8F6B]" />
                <span>Assinar agora • {preco}/mês</span>
              </div>
              <p className="text-xs mt-1 text-[#1F4D3A]/80">Acesso liberado assim que o pagamento for aprovado.</p>
            </button>

            {carregando && (
              <p className="text-xs text-center flex items-center justify-center space-x-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Abrindo o Mercado Pago...</span>
              </p>
            )}
          </div>
        )}

        {fase === 'aguardando' && (
          <div className="bg-white rounded-3xl border border-[#E8DFC9] p-6 space-y-4 shadow-sm text-sm">
            <p>
              Abrimos o <strong>Mercado Pago</strong> em outra aba. Cadastre seu cartão por lá e volte para esta tela. O
              acesso é liberado automaticamente assim que a assinatura for confirmada.
            </p>
            <div className="flex items-center space-x-2 text-xs text-[#1F4D3A]/70">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Aguardando confirmação...</span>
            </div>
            <button
              type="button"
              onClick={() => verificar()}
              className="w-full py-3 rounded-xl bg-[#1F4D3A] hover:bg-[#183d2e] text-white font-bold text-sm flex items-center justify-center space-x-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Já assinei, verificar agora</span>
            </button>
            {linkPendente && (
              <a
                href={linkPendente}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl border border-[#E8DFC9] text-xs font-semibold flex items-center justify-center space-x-1.5 hover:bg-[#FAF7F0]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Abrir o Mercado Pago de novo</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                setFase('escolher');
                setMensagem('');
              }}
              className="w-full text-xs text-[#1F4D3A]/70 hover:underline cursor-pointer"
            >
              Voltar para as opções
            </button>
          </div>
        )}

        <div className="flex items-center justify-between text-[11px] text-[#1F4D3A]/60">
          <span className="flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#6B8F6B]" />
            <span>Pagamento seguro pelo Mercado Pago</span>
          </span>
          {onSair && (
            <button type="button" onClick={onSair} className="flex items-center space-x-1 hover:underline cursor-pointer">
              <LogOut className="w-3.5 h-3.5" />
              <span>Trocar de conta</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
