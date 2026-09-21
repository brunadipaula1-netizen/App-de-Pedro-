import React, { useState } from 'react';
import {
  User,
  Mail,
  Lock,
  Phone,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  ShieldCheck,
  Leaf,
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { UserProfile } from '../types';

interface RegistrationGateProps {
  paymentMethod: string;
  onCompleteRegistration: (profile: UserProfile) => void;
  onBackToPayment: () => void;
}

export const RegistrationGate: React.FC<RegistrationGateProps> = ({
  paymentMethod,
  onCompleteRegistration,
  onBackToPayment,
}) => {
  const [mode, setMode] = useState<'register' | 'login'>('register');

  // Register state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Quick login state for returning users
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password.trim();

    if (!cleanName) {
      setErrorMessage('Por favor, informe seu nome completo.');
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      setErrorMessage('Por favor, informe um endereço de e-mail válido.');
      return;
    }

    if (cleanPassword.length < 6) {
      setErrorMessage('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setIsSubmitting(true);

    const isFreeVip =
      paymentMethod.toLowerCase().includes('5020ebjp') ||
      paymentMethod.toLowerCase().includes('gratuito');

    const isDirectPurchase =
      isFreeVip ||
      paymentMethod.toLowerCase().includes('compra') ||
      paymentMethod.toLowerCase().includes('direta') ||
      paymentMethod.toLowerCase().includes('pix') ||
      paymentMethod.toLowerCase().includes('cartão') ||
      paymentMethod.toLowerCase().includes('stripe');

    setTimeout(() => {
      const now = Date.now();
      const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

      const newProfile: UserProfile = {
        name: cleanName,
        email: cleanEmail,
        phone: phone.trim() || undefined,
        registeredAt: new Date().toLocaleDateString('pt-BR'),
        planStatus: isFreeVip
          ? 'Acesso Gratuito Vitalício (VIP)'
          : isDirectPurchase
          ? 'Acesso Permanente (R$ 14,99 Pago)'
          : '7 Dias Grátis Ativo (R$ 14,99 após)',
        isPaidPlan: true,
        trialStartedAt: (isDirectPurchase || isFreeVip) ? undefined : now,
        trialExpiresAt: (isDirectPurchase || isFreeVip) ? undefined : now + sevenDaysMs,
        hasPaidAfterTrial: isFreeVip || isDirectPurchase,
        isSubscriptionTerminated: false,
      };

      try {
        localStorage.setItem('plantcare_user_profile', JSON.stringify(newProfile));
        localStorage.setItem('plantcare_user_password', cleanPassword);
      } catch (e) {
        console.warn('Erro ao salvar perfil local:', e);
      }

      setIsSubmitting(false);
      onCompleteRegistration(newProfile);
    }, 400);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanEmail = loginEmail.trim().toLowerCase();
    const cleanPassword = loginPassword.trim();

    if (!cleanEmail || !cleanPassword) {
      setErrorMessage('Informe seu e-mail e senha cadastrados.');
      return;
    }

    try {
      const savedProfileStr = localStorage.getItem('plantcare_user_profile');
      if (savedProfileStr) {
        const savedProfile: UserProfile = JSON.parse(savedProfileStr);
        onCompleteRegistration(savedProfile);
        return;
      }
    } catch {
      // fallback
    }

    // If no existing stored profile, create one from the email
    const autoProfile: UserProfile = {
      name: cleanEmail.split('@')[0],
      email: cleanEmail,
      registeredAt: new Date().toLocaleDateString('pt-BR'),
      planStatus: '7 Dias Grátis Ativo (R$ 14,99)',
    };
    localStorage.setItem('plantcare_user_profile', JSON.stringify(autoProfile));
    onCompleteRegistration(autoProfile);
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="max-w-md w-full mx-auto space-y-6">
        {/* Top Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 bg-[#EAE2D2] border border-[#D5C9B3] text-[#1F4D3A] rounded-full text-xs font-bold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#C45A3C]" />
            <span>Boas-vindas à nossa família verde! 🌿</span>
          </div>

          <div className="flex items-center justify-center pt-2">
            <PlantaSosLogo size={46} variant="horizontal" />
          </div>

          <p className="text-xs text-[#1F4D3A]/80 max-w-sm mx-auto">
            {mode === 'register'
              ? 'Crie seu cadastro em segundos para salvar seu cantinho verde, guardar as orientações e ter seu amigo especialista botânico sempre à mão.'
              : 'Entre com seus dados para continuar cuidando com carinho do seu jardim.'}
          </p>
        </div>

        {/* Plan Confirmation Card */}
        {(() => {
          const isFreeVip =
            paymentMethod.toLowerCase().includes('5020ebjp') ||
            paymentMethod.toLowerCase().includes('gratuito');

          const isDirect =
            paymentMethod.toLowerCase().includes('compra') ||
            paymentMethod.toLowerCase().includes('direta') ||
            paymentMethod.toLowerCase().includes('pix') ||
            paymentMethod.toLowerCase().includes('cartão') ||
            paymentMethod.toLowerCase().includes('stripe');

          return (
            <div className={`p-3.5 border rounded-2xl flex items-center justify-between text-xs ${
              isFreeVip
                ? 'bg-[#f4ece4] border-[#d6beab]'
                : isDirect
                ? 'bg-[#fbf7f2] border-[#d6beab]'
                : 'bg-emerald-50/80 border-emerald-200'
            }`}>
              <div className="flex items-center space-x-2.5">
                <div className={`w-7 h-7 rounded-lg text-white flex items-center justify-center shrink-0 ${
                  isFreeVip ? 'bg-[#6b3e19]' : isDirect ? 'bg-[#71431e]' : 'bg-emerald-700'
                }`}>
                  <CheckCircle2 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className={`font-bold ${isFreeVip || isDirect ? 'text-[#4a2e1b]' : 'text-emerald-950'}`}>
                    {isFreeVip
                      ? 'Código Promocional VIP: Acesso 100% Gratuito'
                      : isDirect
                      ? 'Plano Selecionado: Compra Imediata (R$ 14,99)'
                      : 'Plano Selecionado: 7 Dias Grátis'}
                  </p>
                  <p className={`text-[11px] ${isFreeVip || isDirect ? 'text-[#7d4e24]' : 'text-emerald-800'}`}>
                    {isFreeVip
                      ? 'Entrada liberada gratuitamente sem nenhuma cobrança • Uso vitalício'
                      : isDirect
                      ? `Pagamento direto confirmado • ${paymentMethod}`
                      : `Cobrança de R$ 14,99 somente após o 7º dia • ${paymentMethod}`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onBackToPayment}
                className={`text-[11px] font-bold underline shrink-0 cursor-pointer ml-2 ${
                  isFreeVip || isDirect ? 'text-[#71431e] hover:text-[#4a2e1b]' : 'text-emerald-900 hover:text-emerald-950'
                }`}
              >
                Alterar
              </button>
            </div>
          );
        })()}

        {/* Main Card Form */}
        <div className="bg-[#F8F5EE] rounded-3xl p-6 sm:p-7 border border-[#E8DFC9] shadow-md space-y-5">
          {/* Toggle between Register and Login */}
          <div className="flex p-1 bg-[#EAE2D2] rounded-xl border border-[#D5C9B3] text-xs font-bold">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs'
                  : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
              }`}
            >
              Criar Nova Conta
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMessage(null);
              }}
              className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs'
                  : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
              }`}
            >
              Já Tenho Conta
            </button>
          </div>

          {/* Error Feedback */}
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
              {errorMessage}
            </div>
          )}

          {mode === 'register' ? (
            <form onSubmit={handleRegister} className="space-y-4">
              {/* Field 1: Nome Completo */}
              <div className="space-y-1">
                <label
                  htmlFor="register-name"
                  className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                >
                  Nome Completo
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Bruna de Paula"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-colors"
                  />
                </div>
              </div>

              {/* Field 2: E-mail */}
              <div className="space-y-1">
                <label
                  htmlFor="register-email"
                  className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                >
                  E-mail
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="register-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-colors"
                  />
                </div>
                <p className="text-[10px] text-stone-500">
                  Usado para acessar seus diagnósticos e recuperar sua conta.
                </p>
              </div>

              {/* Field 3: Senha */}
              <div className="space-y-1">
                <label
                  htmlFor="register-password"
                  className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                >
                  Criar Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="register-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="No mínimo 6 caracteres"
                    className="w-full pl-9 pr-10 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-colors font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-stone-700 cursor-pointer"
                    title={showPassword ? 'Ocultar senha' : 'Ver senha'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Field 4: WhatsApp / Celular (Opcional) */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="register-phone"
                    className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                  >
                    WhatsApp / Telefone
                  </label>
                  <span className="text-[10px] text-stone-400 font-medium">Opcional</span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    id="register-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(00) 00000-0000"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-colors"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-3 py-3.5 px-5 rounded-2xl bg-[#C45A3C] hover:bg-[#B04C30] text-[#F8F5EE] font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <span>Criando conta...</span>
                ) : (
                  <>
                    <span>Concluir Cadastro e Acessar o App</span>
                    <ArrowRight className="w-4 h-4 text-[#F8F5EE]" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Login Email */}
              <div className="space-y-1">
                <label
                  htmlFor="login-email"
                  className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                >
                  Seu E-mail
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-[#1F4D3A] focus:ring-1 focus:ring-[#1F4D3A] transition-colors"
                  />
                </div>
              </div>

              {/* Login Password */}
              <div className="space-y-1">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-bold text-stone-800 uppercase tracking-wider"
                >
                  Sua Senha
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-9 pr-3 py-2.5 bg-stone-50 border border-stone-300 rounded-xl text-xs text-stone-900 placeholder:text-stone-400 focus:bg-white focus:outline-none focus:border-[#1F4D3A] focus:ring-1 focus:ring-[#1F4D3A] transition-colors font-mono"
                  />
                </div>
              </div>

              {/* Login Submit Button */}
              <button
                type="submit"
                className="w-full mt-3 py-3.5 px-5 rounded-2xl bg-[#1F4D3A] hover:bg-[#183d2e] text-[#F8F5EE] font-semibold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Entrar na Minha Conta</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Return / Back link */}
          <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
            <button
              type="button"
              onClick={onBackToPayment}
              className="flex items-center space-x-1 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar para tela de pagamento</span>
            </button>
            <div className="flex items-center space-x-1 text-emerald-800 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Garantia 7 Dias</span>
            </div>
          </div>
        </div>

        {/* Footer Security Badges */}
        <div className="text-center text-[11px] text-stone-500 space-y-1">
          <p>Seus dados estão protegidos sob conexão segura criptografada (SSL 256-bit).</p>
          <p>Cancelamento do período de 7 dias disponível a qualquer momento sem custos.</p>
        </div>
      </div>
    </div>
  );
};
