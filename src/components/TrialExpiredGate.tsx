import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Zap,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
  XCircle,
  Clock,
  Sparkles,
  Lock,
  KeyRound,
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { UserProfile } from '../types';

interface TrialExpiredGateProps {
  userProfile: UserProfile | null;
  onPayAndReactivate: (method: string) => void;
  onTerminateSubscription: () => void;
  onRestoreTrial: () => void;
  onLogout: () => void;
}

export const TrialExpiredGate: React.FC<TrialExpiredGateProps> = ({
  userProfile,
  onPayAndReactivate,
  onTerminateSubscription,
  onRestoreTrial,
  onLogout,
}) => {
  const [selectedMethod, setSelectedMethod] = useState<'pix' | 'card' | 'code'>('pix');
  const [accessCode, setAccessCode] = useState('');
  const [codeError, setCodeError] = useState<string | null>(null);
  const [pixCopied, setPixCopied] = useState(false);
  const [pixKeyCopied, setPixKeyCopied] = useState(false);
  const [isLoadingCheckout, setIsLoadingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showConfirmTerminate, setShowConfirmTerminate] = useState(false);

  const pixCpfKey = '138.379.654-99';
  const pixCopyPastePayload =
    '00020126330014br.gov.bcb.pix011113837965499520400005303986540514.995802BR5912PLANTCARE AI6009SAO PAULO62070503***630441C2';

  const isTerminated = !!userProfile?.isSubscriptionTerminated;

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixCopyPastePayload);
    setPixCopied(true);
    setTimeout(() => setPixCopied(false), 3000);
  };

  const handleCopyPixKey = () => {
    navigator.clipboard.writeText(pixCpfKey);
    setPixKeyCopied(true);
    setTimeout(() => setPixKeyCopied(false), 3000);
  };

  const handleValidateVipCode = (e: React.FormEvent) => {
    e.preventDefault();
    const rawClean = accessCode.trim();
    if (!rawClean) {
      setCodeError('Digite o código.');
      return;
    }

    const cleanLower = rawClean.toLowerCase();
    if (cleanLower === '5020ebjp') {
      onPayAndReactivate('Acesso Gratuito Vitalício (VIP)');
      return;
    }

    if (cleanLower.includes('7') || cleanLower.includes('vip') || cleanLower.length >= 5) {
      onPayAndReactivate(`Acesso Reativado por Código (${rawClean.toUpperCase()})`);
    } else {
      setCodeError('Código inválido ou expirado.');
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
          'Stripe em modo demonstração: use o PIX (Chave CPF 138.379.654-99) ou confirme para reativar seu acesso.'
        );
      } else {
        throw new Error(data.error || 'Não foi possível iniciar o checkout.');
      }
    } catch (err: any) {
      console.error('Erro ao conectar ao checkout:', err);
      setCheckoutError('Use a chave PIX CPF para efetuar o pagamento imediato.');
    } finally {
      setIsLoadingCheckout(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-2xl w-full mx-auto space-y-6">
        {/* Status Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <PlantaSosLogo size={48} />
          </div>
          {isTerminated ? (
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 bg-stone-200 border border-stone-300 text-stone-700 rounded-full text-xs font-bold shadow-2xs">
              <XCircle className="w-3.5 h-3.5 text-rose-700" />
              <span>Assinatura Encerrada por Ausência de Pagamento</span>
            </div>
          ) : (
            <div className="inline-flex items-center space-x-2 px-3.5 py-1 bg-[#f4ece4] border border-[#d6beab] text-[#4a2e1b] rounded-full text-xs font-bold shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-[#7d4e24]" />
              <span>Período de 7 Dias Grátis Expirado</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-stone-900 tracking-tight">
            {isTerminated
              ? 'Sua Assinatura Foi Encerrada'
              : 'Seus 7 Dias Gratuitos Chegaram ao Fim'}
          </h1>

          <p className="text-sm sm:text-base text-stone-600 max-w-lg mx-auto">
            {isTerminated
              ? `Olá, ${userProfile?.name || 'Cliente'}. Como o valor de R$ 14,99 não foi quitado após os 7 dias grátis, seu acesso ao Planta SOS foi suspenso. Para reativar e continuar cuidando do seu jardim, efetue o pagamento abaixo.`
              : `Olá, ${userProfile?.name || 'Cliente'}! O período de 7 dias grátis terminou. Para continuar diagnosticando suas plantas e mantendo seu jardim ativo, realize o pagamento único de R$ 14,99.`}
          </p>
        </div>

        {/* Expiration Card */}
        <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-stone-900 via-stone-800 to-[#4a2e1b] text-white p-6 sm:p-7 relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1">
                <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#71431e] text-[#fbf7f2] border border-[#8f582c] uppercase tracking-wide">
                  {isTerminated ? 'Status: Cancelado' : 'Cobrança da Licença'}
                </span>
                <h2 className="text-2xl font-bold font-serif">
                  Taxa Única: R$ 14,99
                </h2>
                <p className="text-xs text-stone-300">
                  Sem mensalidades adicionais &bull; Acesso permanente a todos os recursos botânicos
                </p>
              </div>

              <div className="text-left sm:text-right bg-black/30 sm:bg-transparent p-3 sm:p-0 rounded-2xl">
                <span className="text-[11px] text-stone-400 block uppercase tracking-wider font-semibold">
                  Valor a Pagar
                </span>
                <div className="flex items-baseline space-x-1 sm:justify-end">
                  <span className="text-3xl font-extrabold text-[#edd8c4]">
                    R$ 14,99
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Section */}
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center space-y-1">
              <h3 className="text-base font-bold text-stone-900 font-serif">
                Como Você Deseja Efetuar o Pagamento?
              </h3>
              <p className="text-xs text-stone-500">
                Seu acesso será reativado instantaneamente após a confirmação.
              </p>
            </div>

            {/* Method Tabs */}
            <div className="flex items-center justify-center p-1 bg-stone-100 rounded-2xl max-w-md mx-auto">
              <button
                type="button"
                onClick={() => setSelectedMethod('pix')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                  selectedMethod === 'pix'
                    ? 'bg-[#6b3e19] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>PIX</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('card')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                  selectedMethod === 'card'
                    ? 'bg-[#6b3e19] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Cartão</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('code')}
                className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1 transition-all cursor-pointer ${
                  selectedMethod === 'code'
                    ? 'bg-[#6b3e19] text-white shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Código VIP</span>
              </button>
            </div>

            {/* Method 1: PIX */}
            {selectedMethod === 'pix' && (
              <div className="max-w-md mx-auto space-y-4 text-center">
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-4 text-left">
                  <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                    <span className="text-xs font-bold text-stone-800 flex items-center space-x-1">
                      <Zap className="w-3.5 h-3.5 text-[#7d4e24]" />
                      <span>Transferência PIX</span>
                    </span>
                    <span className="text-xs font-extrabold text-[#6b3e19]">
                      R$ 14,99
                    </span>
                  </div>

                  {/* Chave CPF */}
                  <div className="p-3 bg-[#fbf7f2] border border-[#d6beab] rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-[#4a2e1b] uppercase tracking-wide">
                        Chave PIX (CPF)
                      </span>
                      <span className="text-[10px] font-semibold text-[#6b3e19] bg-white px-1.5 py-0.5 rounded border border-[#d6beab]">
                        Recomendado
                      </span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        readOnly
                        value={pixCpfKey}
                        className="flex-1 bg-white border border-[#d6beab] rounded-lg px-2.5 py-1.5 text-xs text-stone-800 font-bold font-mono select-all"
                      />
                      <button
                        type="button"
                        onClick={handleCopyPixKey}
                        className="px-3 py-1.5 bg-[#6b3e19] hover:bg-[#573112] text-white rounded-lg text-xs font-bold flex items-center space-x-1 shrink-0 cursor-pointer transition-colors border border-[#8f582c]/40"
                      >
                        {pixKeyCopied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#edd8c4]" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 text-[#edd8c4]" />
                            <span>Copiar CPF</span>
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-[11px] text-stone-600 leading-snug">
                      No aplicativo do seu banco, transfira <strong>R$ 14,99</strong> para a chave CPF <strong>{pixCpfKey}</strong>.
                    </p>
                  </div>

                  {/* Pix Copia e Cola */}
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-stone-600 block">
                      Ou utilize o código Copia e Cola:
                    </label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        readOnly
                        value={pixCopyPastePayload}
                        className="flex-1 bg-white border border-stone-200 rounded-lg px-2.5 py-1.5 text-xs text-stone-500 font-mono truncate"
                      />
                      <button
                        type="button"
                        onClick={handleCopyPix}
                        className="px-3 py-1.5 bg-[#4a2e1b] hover:bg-[#382213] text-white rounded-lg text-xs font-bold flex items-center space-x-1 shrink-0 cursor-pointer"
                      >
                        {pixCopied ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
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
                </div>

                <button
                  type="button"
                  onClick={() => onPayAndReactivate('PIX (R$ 14,99 - Chave CPF 138.379.654-99)')}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#6b3e19] hover:bg-[#573112] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer border border-[#8f582c]/40"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#edd8c4]" />
                  <span>Já Efetuei o Pagamento via PIX (Reativar Assinatura)</span>
                </button>
              </div>
            )}

            {/* Method 2: Card */}
            {selectedMethod === 'card' && (
              <div className="max-w-md mx-auto text-center space-y-4">
                <div className="p-4 bg-[#fbf7f2] border border-[#d6beab] rounded-2xl text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4a2e1b]">
                      Cartão de Crédito
                    </span>
                    <span className="text-[11px] font-bold text-[#6b3e19] bg-white px-2 py-0.5 rounded-md border border-[#d6beab]">
                      R$ 14,99
                    </span>
                  </div>
                  <p className="text-xs text-stone-700">
                    Pagamento 100% seguro com criptografia de ponta a ponta. Liberação imediata da sua licença definitiva.
                  </p>
                </div>

                {checkoutError && (
                  <div className="p-3 bg-[#fbf6f2] border border-[#d6beab] text-[#543419] text-xs rounded-xl text-left">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleCardCheckout}
                  disabled={isLoadingCheckout}
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#6b3e19] hover:bg-[#573112] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60 border border-[#8f582c]/40"
                >
                  {isLoadingCheckout ? (
                    <span>Conectando ao Stripe...</span>
                  ) : (
                    <>
                      <CreditCard className="w-4 h-4 text-[#edd8c4]" />
                      <span>Pagar R$ 14,99 no Cartão (Reativar)</span>
                      <ArrowRight className="w-4 h-4 ml-1 text-[#edd8c4]" />
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Method 3: VIP Code / Voucher */}
            {selectedMethod === 'code' && (
              <form onSubmit={handleValidateVipCode} className="max-w-md mx-auto space-y-4 text-left">
                <div className="p-4 bg-stone-50 border border-stone-200 rounded-2xl space-y-2">
                  <label htmlFor="input-reactivate-code" className="text-xs font-bold text-stone-800 block">
                    Código Promocional ou VIP
                  </label>
                  <p className="text-xs text-stone-500">
                    Insira seu código de acesso para reativar gratuitamente sem pagar nada:
                  </p>
                  <div className="pt-1">
                    <input
                      id="input-reactivate-code"
                      type="text"
                      placeholder="Insira o seu código aqui"
                      value={accessCode}
                      onChange={(e) => {
                        setAccessCode(e.target.value);
                        setCodeError(null);
                      }}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3 py-2 text-sm text-stone-900 font-mono focus:ring-2 focus:ring-[#71431e] focus:border-[#71431e]"
                    />
                  </div>
                  {codeError && (
                    <p className="text-xs text-rose-600 font-semibold">{codeError}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-2xl bg-[#6b3e19] hover:bg-[#573112] text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer border border-[#8f582c]/40"
                >
                  <KeyRound className="w-4 h-4 text-[#edd8c4]" />
                  <span>Reativar com Código Gratuito</span>
                </button>
              </form>
            )}

            {/* Non-payment / Termination section as requested */}
            <div className="pt-6 border-t border-stone-200">
              {!isTerminated && (
                <div className="text-center space-y-3">
                  {!showConfirmTerminate ? (
                    <button
                      type="button"
                      onClick={() => setShowConfirmTerminate(true)}
                      className="text-xs text-stone-500 hover:text-rose-700 underline font-medium transition-colors cursor-pointer"
                    >
                      Não desejo pagar os R$ 14,99 (Encerrar minha assinatura)
                    </button>
                  ) : (
                    <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-left space-y-3 animate-fadeIn">
                      <div className="flex items-start space-x-2">
                        <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <h4 className="text-xs font-bold text-rose-900">
                            Confirmar Encerramento da Assinatura?
                          </h4>
                          <p className="text-[11px] text-rose-800 mt-0.5">
                            Ao encerrar sem pagar, seu acesso às análises de plantas e aos diagnósticos por IA será suspenso imediatamente.
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 pt-1">
                        <button
                          type="button"
                          onClick={onTerminateSubscription}
                          className="flex-1 py-2 px-3 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold cursor-pointer transition-colors"
                        >
                          Sim, Encerrar Minha Assinatura
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirmTerminate(false)}
                          className="py-2 px-3 bg-white border border-stone-200 text-stone-700 rounded-xl text-xs font-semibold cursor-pointer hover:bg-stone-50"
                        >
                          Voltar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dev / Test simulator helpers */}
              <div className="mt-4 pt-3 border-t border-dashed border-stone-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-stone-500">
                <button
                  type="button"
                  onClick={onRestoreTrial}
                  className="hover:text-emerald-800 underline decoration-dotted font-medium cursor-pointer"
                  title="Reinicia o contador de 7 dias grátis para testes"
                >
                  ↺ Restaurar Período de 7 Dias Grátis (Para Testes)
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="hover:text-stone-800 underline font-medium cursor-pointer"
                >
                  Trocar de Conta / Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
