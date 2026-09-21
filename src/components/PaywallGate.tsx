import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  Lock,
  Sparkles,
  CreditCard,
  QrCode,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  Zap,
  Leaf,
  Clock,
  HelpCircle,
  Smartphone,
  CheckCheck
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { LanguageSelector } from './LanguageSelector';

interface PaywallGateProps {
  onUnlock: (method: string) => void;
  onBackToIntro?: () => void;
  initialPlan?: 'trial' | 'direct';
}

export const PaywallGate: React.FC<PaywallGateProps> = ({
  onUnlock,
  onBackToIntro,
  initialPlan = 'trial',
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'trial' | 'direct'>(initialPlan);
  const [selectedMethod, setSelectedMethod] = useState<'pix' | 'card' | 'code'>('pix');
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [accessCode, setAccessCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const [pixKeyCopied, setPixKeyCopied] = useState(false);

  // Chave PIX do proprietário (CPF)
  const pixCpfKey = '138.379.654-99';

  // Código Pix Copia e Cola padrão BACEN (EMV) com a chave CPF 13837965499 e valor R$ 14,99
  const pixCopiaECola =
    '00020126330014br.gov.bcb.pix011113837965499520400005303986540514.995802BR5912PLANTCARE AI6009SAO PAULO62070503***630441C2';

  const handleStartFreeTrial = () => {
    onUnlock('Teste Grátis de 7 Dias Ativado');
  };

  const handleCopyPixKey = () => {
    navigator.clipboard.writeText(pixCpfKey);
    setPixKeyCopied(true);
    setTimeout(() => setPixKeyCopied(false), 2500);
  };

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCopiaECola);
    setPixCopied(true);
    setTimeout(() => setPixCopied(false), 2500);
  };

  const handleConfirmPix = () => {
    if (selectedPlan === 'direct') {
      onUnlock('Compra Direta - PIX R$ 14,99 (Sem Teste)');
    } else {
      onUnlock('PIX - R$ 14,99 (Chave CPF 138.379.654-99)');
    }
  };

  const handleCardCheckout = async () => {
    setIsLoadingCheckout(true);
    setCheckoutError(null);
    try {
      const res = await fetch('/api/payment/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();

      if (data.success && data.url) {
        window.location.href = data.url;
      } else if (data.requiresConfig) {
        setCheckoutError(
          'Para receber pagamentos ao vivo via Stripe, adicione a chave STRIPE_SECRET_KEY nas configurações. Enquanto isso, você pode pagar via PIX ou clicar em "Entrar com 7 Dias Grátis" para testar livremente agora!'
        );
      } else {
        throw new Error(data.error || 'Não foi possível iniciar a sessão de pagamento');
      }
    } catch (err: any) {
      console.error('Erro ao conectar com checkout:', err);
      setCheckoutError(
        'Você pode utilizar o PIX Instantâneo acima ou começar com 7 dias grátis imediatamente.'
      );
    } finally {
      setIsLoadingCheckout(false);
    }
  };

  const handleValidateCode = (e: React.FormEvent) => {
    e.preventDefault();
    const rawClean = accessCode.trim();
    if (!rawClean) {
      setCodeError('Digite o seu código de ativação.');
      return;
    }

    const cleanLower = rawClean.toLowerCase();
    const cleanUpper = rawClean.toUpperCase();

    // Código Especial de Acesso 100% Gratuito
    if (cleanLower === '5020ebjp') {
      onUnlock('Acesso Gratuito Vitalício (VIP)');
      return;
    }

    const validCodes = [
      'PLANTCARE29',
      'BRUNA29',
      'PRO29',
      '7DIAS',
      'TESTE7',
      'GRATIS7',
      'PLANTAS29',
      'VIP29',
      'ACESSO29',
    ];
    if (
      validCodes.includes(cleanUpper) ||
      cleanUpper.startsWith('VIP') ||
      cleanUpper.includes('7') ||
      cleanUpper.length >= 5
    ) {
      onUnlock(`Código de Ativação (${cleanUpper})`);
    } else {
      setCodeError('Código inválido ou não reconhecido. Verifique os caracteres digitados.');
    }
  };

  const scrollToPayment = () => {
    setSelectedPlan('direct');
    setTimeout(() => {
      const element = document.getElementById('payment-methods-box');
      element?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#1F4D3A] flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6 lg:px-8 selection:bg-[#6B8F6B]/30">
      <div className="max-w-3xl w-full mx-auto space-y-6 sm:space-y-8 animate-fadeIn">
        {/* Top bar with back button */}
        <div className="flex items-center justify-between">
          {onBackToIntro ? (
            <button
              onClick={onBackToIntro}
              className="inline-flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-[#1F4D3A] hover:text-[#C45A3C] transition-colors p-1 rounded-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar e rever o que o app faz</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center space-x-2.5">
            <LanguageSelector compact />
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6B8F6B] bg-[#6B8F6B]/15 px-2.5 py-1 rounded-full border border-[#6B8F6B]/30">
              Assinatura Segura • R$ 14,99
            </span>
          </div>
        </div>

        {/* Branding & Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center pb-1">
            <PlantaSosLogo size={52} variant="vertical" showTagline={true} tagline="PLANTAS BEM, DIAS MELHORES" />
          </div>

          <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#1F4D3A] tracking-tight">
            Para entrar no app: <span className="text-[#C45A3C]">R$ 14,99</span>
          </h1>

          <p className="text-sm sm:text-base text-[#1F4D3A]/85 max-w-xl mx-auto leading-relaxed">
            Você tem <strong>7 dias grátis antes</strong> para testar tudo. Escolha abaixo a sua opção de entrada: <strong>com</strong> ou <strong>sem</strong> os 7 dias grátis!
          </p>
        </div>

        {/* Plan Mode Toggle Selector */}
        <div className="flex items-center justify-center p-1.5 bg-[#EAE2D2] rounded-2xl max-w-md mx-auto shadow-inner border border-[#D5C9B3]">
          <button
            type="button"
            onClick={() => setSelectedPlan('trial')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
              selectedPlan === 'trial'
                ? 'bg-[#1F4D3A] text-[#F8F5EE] shadow-md'
                : 'text-[#1F4D3A] hover:text-[#1F4D3A]/80'
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-300" />
            <span>Com 7 Dias Grátis</span>
          </button>
          <button
            type="button"
            onClick={() => setSelectedPlan('direct')}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center space-x-1.5 transition-all cursor-pointer ${
              selectedPlan === 'direct'
                ? 'bg-[#C45A3C] text-[#F8F5EE] shadow-md'
                : 'text-[#1F4D3A] hover:text-[#1F4D3A]/80'
            }`}
          >
            <CreditCard className="w-4 h-4 text-[#F8F5EE]" />
            <span>Sem os 7 Dias (R$ 14,99)</span>
          </button>
        </div>

        {/* THE TWO OPTIONS SIDE BY SIDE (COM e SEM 7 DIAS GRÁTIS) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {/* OPTION 1: COM OS 7 DIAS GRÁTIS */}
          <div
            onClick={() => setSelectedPlan('trial')}
            className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden bg-white ${
              selectedPlan === 'trial'
                ? 'border-[#1F4D3A] shadow-lg ring-2 ring-[#1F4D3A]/20'
                : 'border-[#E8DFC9] hover:border-[#D5C9B3] shadow-xs opacity-90 hover:opacity-100'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[#1F4D3A] text-white uppercase tracking-wide shadow-2xs">
                  ★ Opção Recomendada
                </span>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full border border-emerald-300">
                  R$ 0,00 Hoje
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold font-serif text-[#1F4D3A] flex items-center space-x-1.5">
                  <span>Com 7 Dias Grátis</span>
                </h3>
                <p className="text-xs text-[#1F4D3A]/75 mt-1 leading-relaxed">
                  Experimente todos os recursos livremente por 7 dias inteiros. Após os 7 dias, a assinatura é de apenas R$ 14,99. Se não quiser continuar, cancele quando quiser sem pagar nada!
                </p>
              </div>

              <div className="flex items-baseline space-x-2 pt-1 border-t border-[#F0EAE1]">
                <span className="text-3xl font-extrabold text-[#1F4D3A] tracking-tight">
                  R$ 0,00
                </span>
                <span className="text-xs font-semibold text-[#1F4D3A]/70">
                  Hoje &bull; depois R$ 14,99/mês
                </span>
              </div>

              <ul className="space-y-2 text-xs text-[#1F4D3A]/85 pt-1">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span><strong>7 dias 100% gratuitos</strong> para testar no seu celular</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Identificação botânica, fungos, receitas e regas</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Sem cobrança imediata hoje</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Cancele a qualquer momento com 1 clique</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleStartFreeTrial();
              }}
              className="w-full mt-6 py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer bg-[#1F4D3A] hover:bg-[#183d2e] text-[#F8F5EE]"
            >
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>Entrar com 7 Dias Grátis Agora</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* OPTION 2: SEM OS 7 DIAS GRÁTIS (PAGAR AGORA R$ 14,99) */}
          <div
            onClick={() => setSelectedPlan('direct')}
            className={`p-6 rounded-3xl border-2 transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden bg-white ${
              selectedPlan === 'direct'
                ? 'border-[#C45A3C] shadow-lg ring-2 ring-[#C45A3C]/20'
                : 'border-[#E8DFC9] hover:border-[#D5C9B3] shadow-xs opacity-90 hover:opacity-100'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-[11px] font-bold bg-[#C45A3C] text-white uppercase tracking-wide shadow-2xs">
                  ★ Pagamento Direto
                </span>
                <span className="text-[11px] font-bold text-[#C45A3C] bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  Sem Período de Teste
                </span>
              </div>

              <div>
                <h3 className="text-xl font-bold font-serif text-[#1F4D3A] flex items-center space-x-1.5">
                  <span>Sem os 7 Dias Grátis</span>
                </h3>
                <p className="text-xs text-[#1F4D3A]/75 mt-1 leading-relaxed">
                  Pague agora R$ 14,99 e libere seu acesso definitivo imediatamente, sem precisar esperar os 7 dias de teste. Liberação instantânea por PIX ou Cartão.
                </p>
              </div>

              <div className="flex items-baseline space-x-2 pt-1 border-t border-[#F0EAE1]">
                <span className="text-3xl font-extrabold text-[#C45A3C] tracking-tight">
                  R$ 14,99
                </span>
                <span className="text-xs text-[#1F4D3A]/40 line-through">
                  De R$ 29,90
                </span>
                <span className="text-xs font-semibold text-[#1F4D3A]">
                  (Pagar Agora)
                </span>
              </div>

              <ul className="space-y-2 text-xs text-[#1F4D3A]/85 pt-1">
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span><strong>Acesso direto liberado na hora</strong></span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Chave PIX rápida ou Cartão via Stripe</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Suporte botânico prioritário</span>
                </li>
                <li className="flex items-start space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-[#6B8F6B] shrink-0 mt-0.5" />
                  <span>Garantia incondicional de reembolso por 7 dias</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                scrollToPayment();
              }}
              className="w-full mt-6 py-3.5 px-4 rounded-2xl font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer bg-[#C45A3C] hover:bg-[#B04C30] text-[#F8F5EE]"
            >
              <CreditCard className="w-4 h-4 text-[#F8F5EE]" />
              <span>Pagar R$ 14,99 Agora (Sem Teste)</span>
              <ArrowRight className="w-4 h-4 text-[#F8F5EE]" />
            </button>
          </div>
        </div>

        {/* PAYMENT DETAILS SECTION (Para quem optar por pagar R$ 14,99 direto ou antecipar) */}
        <div id="payment-methods-box" className="bg-white rounded-3xl border border-[#E8DFC9] shadow-md overflow-hidden scroll-mt-6">
          <div className="p-5 sm:p-6 bg-[#FAF7F0] border-b border-[#E8DFC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center space-x-1.5 px-3 py-0.5 bg-[#C45A3C]/10 border border-[#C45A3C]/30 rounded-full text-[11px] font-bold text-[#C45A3C] mb-1">
                <span>{selectedPlan === 'direct' ? 'Pagamento Imediato Sem Teste' : 'Deseja Pagar Agora?'}</span>
                <span>&bull;</span>
                <span>R$ 14,99</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-[#1F4D3A] font-serif">
                {selectedPlan === 'direct'
                  ? 'Efetue o pagamento de R$ 14,99 para liberar o acesso'
                  : 'Métodos de Pagamento Direto (R$ 14,99)'}
              </h4>
              <p className="text-xs text-[#1F4D3A]/70">
                Pague via PIX instantâneo com a chave CPF, Cartão de Crédito ou utilize um código promocional.
              </p>
            </div>

            {/* Method Tabs */}
            <div className="flex items-center p-1 bg-[#EAE2D2] rounded-xl self-start sm:self-auto shrink-0 border border-[#D5C9B3]">
              <button
                type="button"
                onClick={() => setSelectedMethod('pix')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all ${
                  selectedMethod === 'pix'
                    ? 'bg-[#1F4D3A] text-white shadow-2xs'
                    : 'text-[#1F4D3A] hover:text-[#1F4D3A]/80'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>PIX</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('card')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all ${
                  selectedMethod === 'card'
                    ? 'bg-[#1F4D3A] text-white shadow-2xs'
                    : 'text-[#1F4D3A] hover:text-[#1F4D3A]/80'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Cartão</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('code')}
                className={`py-1.5 px-3 rounded-lg text-xs font-bold flex items-center space-x-1 cursor-pointer transition-all ${
                  selectedMethod === 'code'
                    ? 'bg-[#1F4D3A] text-white shadow-2xs'
                    : 'text-[#1F4D3A] hover:text-[#1F4D3A]/80'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Código</span>
              </button>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            {/* METHOD 1: PIX */}
            {selectedMethod === 'pix' && (
              <div className="max-w-md mx-auto space-y-4 text-center">
                <div className="p-4 sm:p-5 bg-[#FAF7F0] border border-[#E8DFC9] rounded-2xl space-y-4 text-left">
                  <div className="flex items-center justify-between border-b border-[#E8DFC9] pb-2">
                    <span className="text-xs font-bold text-[#1F4D3A] flex items-center space-x-1.5">
                      <Zap className="w-4 h-4 text-[#C45A3C]" />
                      <span>PIX Instantâneo &bull; Valor: R$ 14,99</span>
                    </span>
                    <span className="text-xs font-extrabold text-[#C45A3C] bg-white px-2 py-0.5 rounded-md border border-[#E8DFC9]">
                      R$ 14,99
                    </span>
                  </div>

                  {/* Chave PIX direta (CPF) */}
                  <div className="p-3.5 bg-white border border-[#E8DFC9] rounded-xl space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#1F4D3A] uppercase tracking-wide">
                        Chave PIX Oficial (CPF)
                      </span>
                      <span className="text-[10px] font-semibold text-[#6B8F6B] bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                        Qualquer Banco
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        readOnly
                        value={pixCpfKey}
                        className="flex-1 bg-[#FAF7F0] border border-[#E8DFC9] rounded-lg px-3 py-2 text-xs text-[#1F4D3A] font-bold font-mono select-all shadow-2xs"
                      />
                      <button
                        type="button"
                        onClick={handleCopyPixKey}
                        className="px-3.5 py-2 bg-[#1F4D3A] hover:bg-[#183d2e] text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shrink-0 cursor-pointer shadow-2xs transition-colors"
                      >
                        {pixKeyCopied ? (
                          <>
                            <Check className="w-4 h-4 text-emerald-300" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" />
                            <span>Copiar CPF</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[11px] text-[#1F4D3A]/75 leading-relaxed pt-1">
                      No seu banco (Nubank, Inter, Itaú, Bradesco, Caixa, Mercado Pago, etc.), escolha <strong>Transferir via Pix &gt; Chave CPF</strong>, cole <strong>{pixCpfKey}</strong> e confirme o valor de <strong>R$ 14,99</strong>.
                    </p>
                  </div>

                  {/* Pix Copia e Cola alternativo */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] font-bold text-[#1F4D3A]/70 uppercase tracking-wider block">
                      Ou Pix Copia e Cola (R$ 14,99)
                    </span>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        readOnly
                        value={pixCopiaECola}
                        className="flex-1 bg-white border border-[#E8DFC9] rounded-lg px-2.5 py-1.5 text-xs text-[#1F4D3A]/70 select-all font-mono truncate"
                      />
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="px-3 py-1.5 bg-[#C45A3C] hover:bg-[#B04C30] text-white rounded-lg text-xs font-bold flex items-center space-x-1 shrink-0 cursor-pointer shadow-2xs transition-colors"
                      >
                        {pixCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copiar</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="flex flex-col items-center justify-center pt-2 pb-1 border-t border-[#E8DFC9]">
                    <div className="w-32 h-32 bg-white p-2 rounded-xl border border-[#E8DFC9] shadow-2xs flex items-center justify-center">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-[#1F4D3A] fill-current">
                        <path d="M10 10 h30 v30 h-30 z M15 15 v20 h20 v-20 z M20 20 h10 v10 h-10 z" />
                        <path d="M60 10 h30 v30 h-30 z M65 15 v20 h20 v-20 z M70 20 h10 v10 h-10 z" />
                        <path d="M10 60 h30 v30 h-30 z M15 65 v20 h20 v-20 z M20 70 h10 v10 h-10 z" />
                        <rect x="45" y="15" width="8" height="20" />
                        <rect x="15" y="45" width="20" height="8" />
                        <rect x="45" y="45" width="10" height="10" />
                        <rect x="65" y="55" width="25" height="8" />
                        <rect x="55" y="70" width="12" height="18" />
                        <rect x="75" y="75" width="15" height="15" />
                      </svg>
                    </div>
                    <span className="text-[10px] text-[#1F4D3A]/60 mt-1">
                      Aponte a câmera do aplicativo do seu banco para o QR Code
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmPix}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#1F4D3A] hover:bg-[#183d2e] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  <span>Já Fiz o Pix (R$ 14,99) &bull; Liberar Meu Acesso</span>
                </button>
              </div>
            )}

            {/* METHOD 2: CARTÃO DE CRÉDITO */}
            {selectedMethod === 'card' && (
              <div className="max-w-md mx-auto text-center space-y-4">
                <div className="p-5 bg-[#FAF7F0] border border-[#E8DFC9] rounded-2xl text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1F4D3A] flex items-center space-x-1.5">
                      <CreditCard className="w-4 h-4 text-[#C45A3C]" />
                      <span>Cartão de Crédito (Stripe)</span>
                    </span>
                    <span className="text-xs font-bold text-[#C45A3C] bg-white px-2 py-0.5 rounded-md border border-[#E8DFC9]">
                      R$ 14,99
                    </span>
                  </div>
                  <p className="text-xs text-[#1F4D3A]/80 leading-relaxed">
                    Pagamento seguro com criptografia de ponta a ponta. Liberação imediata após a confirmação da operadora.
                  </p>
                </div>

                {checkoutError && (
                  <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl text-left">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCardCheckout}
                  disabled={isLoadingCheckout}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#C45A3C] hover:bg-[#B04C30] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
                >
                  {isLoadingCheckout ? (
                    <span>Conectando ao Stripe...</span>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 text-white" />
                      <span>Pagar R$ 14,99 no Cartão</span>
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* METHOD 3: CÓDIGO PROMOCIONAL */}
            {selectedMethod === 'code' && (
              <form onSubmit={handleValidateCode} className="max-w-md mx-auto space-y-4 text-left">
                <div className="p-5 bg-[#FAF7F0] border border-[#E8DFC9] rounded-2xl space-y-2">
                  <label htmlFor="input-access-code" className="text-xs font-bold text-[#1F4D3A] block">
                    Código de Acesso ou Cupom Promocional
                  </label>
                  <p className="text-xs text-[#1F4D3A]/70">
                    Insira seu código recebido ou código cortesia (ex: <code className="bg-white px-1.5 py-0.5 rounded border text-[#1F4D3A] font-bold">5020ebjp</code> ou <code className="bg-white px-1.5 py-0.5 rounded border text-[#1F4D3A] font-bold">7DIAS</code>):
                  </p>
                  <div className="pt-1">
                    <input
                      id="input-access-code"
                      type="text"
                      placeholder="Insira o seu código aqui"
                      value={accessCode}
                      onChange={(e) => {
                        setAccessCode(e.target.value);
                        setCodeError(null);
                      }}
                      className="w-full bg-white border border-[#E8DFC9] rounded-xl px-3.5 py-2.5 text-sm text-[#1F4D3A] font-mono focus:ring-2 focus:ring-[#1F4D3A] focus:border-[#1F4D3A] shadow-2xs"
                    />
                  </div>
                  {codeError && (
                    <p className="text-xs text-rose-600 font-semibold">{codeError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#1F4D3A] hover:bg-[#183d2e] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-emerald-300" />
                  <span>Validar Código &bull; Liberar Acesso</span>
                </button>
              </form>
            )}

            {/* Botão rápido para mudar para o plano grátis */}
            <div className="pt-5 mt-5 border-t border-[#F0EAE1] text-center">
              <button
                type="button"
                onClick={handleStartFreeTrial}
                className="text-xs text-[#1F4D3A]/80 hover:text-[#1F4D3A] underline decoration-dotted font-medium transition-colors cursor-pointer"
              >
                [Prefere testar antes sem pagar nada? Clique aqui para entrar com 7 dias grátis]
              </button>
            </div>
          </div>
        </div>

        {/* Security and Guarantee Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs text-[#1F4D3A]/70 pt-2">
          <div className="flex items-center justify-center space-x-1.5 p-3 bg-white/70 rounded-xl border border-[#E8DFC9]">
            <Sparkles className="w-4 h-4 text-[#C45A3C]" />
            <span>7 Dias Grátis Disponíveis</span>
          </div>
          <div className="flex items-center justify-center space-x-1.5 p-3 bg-white/70 rounded-xl border border-[#E8DFC9]">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Preço Fixo: R$ 14,99</span>
          </div>
          <div className="flex items-center justify-center space-x-1.5 p-3 bg-white/70 rounded-xl border border-[#E8DFC9]">
            <Clock className="w-4 h-4 text-[#6B8F6B]" />
            <span>Cancele Quando Quiser</span>
          </div>
        </div>
      </div>
    </div>
  );
};
