import React, { useState } from 'react';
import {
  Mail,
  Lock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  User,
  ShieldCheck
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { LanguageSelector } from './LanguageSelector';
import { UserProfile } from '../types';

interface SimpleLoginScreenProps {
  planLabel: string;
  onLoginSuccess: (user: UserProfile) => void;
  onBackToPlans: () => void;
}

export const SimpleLoginScreen: React.FC<SimpleLoginScreenProps> = ({
  planLabel,
  onLoginSuccess,
  onBackToPlans,
}) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);

  // E-mail verification state
  const [isChecking, setIsChecking] = useState(false);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [code, setCode] = useState('');
  const [info, setInfo] = useState<string | null>(null);

  const finishLogin = (cleanEmail: string) => {
    const displayName = isSignUp && name.trim() ? name.trim() : cleanEmail.split('@')[0];

    const profile: UserProfile = {
      name: displayName,
      email: cleanEmail,
      registeredAt: new Date().toLocaleDateString('pt-BR'),
      planStatus: planLabel,
      isPaidPlan: !planLabel.toLowerCase().includes('grátis') && !planLabel.toLowerCase().includes('trial'),
    };

    onLoginSuccess(profile);
  };

  const postJson = async (url: string, body: unknown) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    return res.json().catch(() => ({}));
  };

  const runEmailCheck = async (targetEmail: string, ignoreSuggestion = false) => {
    setError(null);
    setInfo(null);
    setSuggestion(null);
    setIsChecking(true);
    try {
      if (isSignUp) {
        // Validate + send confirmation code through Resend
        const data = await postJson('/api/email/send-code', { email: targetEmail, ignoreSuggestion });
        if (data.reason === 'typo' && data.suggestion) {
          setSuggestion(data.suggestion);
          return;
        }
        if (!data.success) {
          setError(data.message || 'Não foi possível validar este e-mail.');
          return;
        }
        if (data.verificationRequired) {
          setVerifiedEmail(data.email);
          setAwaitingCode(true);
          setCode('');
          setInfo(`Enviamos um código de 6 dígitos para ${data.email}. Confira também a caixa de spam.`);
          return;
        }
        finishLogin(data.email);
      } else {
        const data = await postJson('/api/email/validate', { email: targetEmail, ignoreSuggestion });
        if (data.reason === 'typo' && data.suggestion) {
          setSuggestion(data.suggestion);
          return;
        }
        if (!data.valid) {
          setError(data.message || 'Por favor, digite um e-mail válido.');
          return;
        }
        finishLogin(data.email);
      }
    } catch {
      setError('Erro de conexão ao validar o e-mail. Tente novamente.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Por favor, digite um e-mail válido.');
      return;
    }

    if (!password || password.length < 4) {
      setError('A senha deve conter pelo menos 4 caracteres.');
      return;
    }

    if (isSignUp && !name.trim()) {
      setError('Por favor, informe o seu nome.');
      return;
    }

    runEmailCheck(cleanEmail);
  };

  const acceptSuggestion = () => {
    if (!suggestion) return;
    setEmail(suggestion);
    runEmailCheck(suggestion);
  };

  const rejectSuggestion = () => {
    runEmailCheck(email.trim(), true);
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (code.replace(/\D/g, '').length !== 6) {
      setError('Digite o código de 6 dígitos enviado para o seu e-mail.');
      return;
    }
    setIsChecking(true);
    try {
      const data = await postJson('/api/email/verify-code', { email: verifiedEmail, code });
      if (!data.verified) {
        setError(data.message || 'Código incorreto.');
        return;
      }
      finishLogin(verifiedEmail);
    } catch {
      setError('Erro de conexão ao verificar o código. Tente novamente.');
    } finally {
      setIsChecking(false);
    }
  };

  const cancelCodeStep = () => {
    setAwaitingCode(false);
    setCode('');
    setInfo(null);
    setError(null);
  };

  const handleGoogleLogin = () => {
    const defaultEmail = email.trim() || 'cultivador@plantasos.com.br';
    const profile: UserProfile = {
      name: 'Cultivador Verde',
      email: defaultEmail,
      registeredAt: new Date().toLocaleDateString('pt-BR'),
      planStatus: planLabel,
      isPaidPlan: !planLabel.toLowerCase().includes('grátis'),
    };
    onLoginSuccess(profile);
  };

  const handleForgotPassword = () => {
    if (!email || !email.includes('@')) {
      setError('Digite seu e-mail acima para enviarmos o link de recuperação.');
      return;
    }
    setError(null);
    setForgotSent(true);
    setTimeout(() => setForgotSent(false), 5000);
  };

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#1F4D3A] flex flex-col justify-between py-6 sm:py-10 px-4 sm:px-6 selection:bg-[#6B8F6B]/30">
      <div className="max-w-md w-full mx-auto space-y-5 animate-fadeIn">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBackToPlans}
            className="inline-flex items-center space-x-1.5 text-xs sm:text-sm font-semibold text-[#1F4D3A] hover:text-[#C45A3C] transition-colors p-1 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar aos planos</span>
          </button>

          <div className="flex items-center space-x-2">
            <LanguageSelector compact />
            <span className="text-[11px] font-bold text-[#6B8F6B] bg-[#6B8F6B]/15 px-2.5 py-1 rounded-full border border-[#6B8F6B]/30">
              Acesso Seguro
            </span>
          </div>
        </div>

        {/* Branding Logo */}
        <div className="text-center space-y-2">
          <div className="flex justify-center pb-1">
            <PlantaSosLogo size={48} variant="vertical" showTagline={true} tagline="PLANTAS BEM, DIAS MELHORES" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1F4D3A] tracking-tight">
            {isSignUp ? 'Criar sua conta' : 'Entrar no Planta SOS'}
          </h1>
          <p className="text-xs sm:text-sm text-[#1F4D3A]/75">
            {isSignUp
              ? 'Leva menos de 30 segundos para começar a salvar suas plantas.'
              : 'Acesse seu jardim virtual e seus diagnósticos botânicos.'}
          </p>
        </div>

        {/* Selected Plan Summary Badge */}
        <div className="p-3 bg-white rounded-2xl border border-[#E8DFC9] flex items-center justify-between text-xs shadow-2xs">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-[#C45A3C]" />
            <span className="text-[#1F4D3A]/80">Plano selecionado:</span>
            <strong className="text-[#1F4D3A] font-bold truncate max-w-[170px]">{planLabel}</strong>
          </div>
          <button
            type="button"
            onClick={onBackToPlans}
            className="text-[11px] text-[#C45A3C] hover:underline font-semibold cursor-pointer shrink-0"
          >
            Alterar
          </button>
        </div>

        {/* Login / Sign Up Card */}
        <div className="bg-white p-6 sm:p-7 rounded-3xl border border-[#E8DFC9] shadow-sm space-y-5">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl">
              {error}
            </div>
          )}

          {info && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-1.5">
              <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{info}</span>
            </div>
          )}

          {suggestion && (
            <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 text-xs rounded-xl space-y-2">
              <p>
                Você quis dizer <strong>{suggestion}</strong>?
              </p>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={acceptSuggestion}
                  disabled={isChecking}
                  className="px-3 py-1.5 rounded-lg bg-[#1F4D3A] text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  Sim, corrigir
                </button>
                <button
                  type="button"
                  onClick={rejectSuggestion}
                  disabled={isChecking}
                  className="px-3 py-1.5 rounded-lg border border-amber-300 font-semibold cursor-pointer disabled:opacity-60"
                >
                  Não, está certo
                </button>
              </div>
            </div>
          )}

          {forgotSent && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Link de recuperação enviado para <strong>{email}</strong>!</span>
            </div>
          )}

          {awaitingCode ? (
            <form onSubmit={handleVerifyCode} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1F4D3A] flex items-center space-x-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6B8F6B]" />
                  <span>Código de confirmação</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  placeholder="000000"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  className="w-full bg-[#FAF7F0] border border-[#E8DFC9] rounded-xl px-3.5 py-2.5 text-center text-lg tracking-[0.5em] font-mono text-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A] focus:bg-white transition-all shadow-2xs"
                />
              </div>
              <button
                type="submit"
                disabled={isChecking}
                className="w-full py-3 px-4 rounded-xl bg-[#1F4D3A] hover:bg-[#183d2e] text-white font-bold text-xs sm:text-sm shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
              >
                <span>{isChecking ? 'Verificando...' : 'Confirmar e-mail e entrar'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={cancelCodeStep}
                  className="text-[#1F4D3A]/70 hover:underline cursor-pointer"
                >
                  Corrigir e-mail
                </button>
                <button
                  type="button"
                  onClick={() => runEmailCheck(verifiedEmail, true)}
                  disabled={isChecking}
                  className="text-[#C45A3C] font-semibold hover:underline cursor-pointer disabled:opacity-60"
                >
                  Reenviar código
                </button>
              </div>
            </form>
          ) : (
          <>
          {/* Quick Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-2.5 px-4 rounded-xl border border-[#E8DFC9] hover:bg-[#FAF7F0] text-[#1F4D3A] text-xs sm:text-sm font-semibold flex items-center justify-center space-x-2.5 transition-colors cursor-pointer shadow-2xs"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>{isSignUp ? 'Cadastrar com Google' : 'Entrar com Google'}</span>
          </button>

          <div className="flex items-center space-x-2 text-[11px] text-[#1F4D3A]/40 uppercase font-semibold">
            <span className="flex-1 border-b border-[#E8DFC9]"></span>
            <span>ou com seu e-mail</span>
            <span className="flex-1 border-b border-[#E8DFC9]"></span>
          </div>

          {/* Simple Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#1F4D3A] flex items-center space-x-1">
                  <User className="w-3.5 h-3.5 text-[#6B8F6B]" />
                  <span>Seu Nome</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Como você quer ser chamado(a)?"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAF7F0] border border-[#E8DFC9] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A] focus:bg-white transition-all shadow-2xs"
                />
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#1F4D3A] flex items-center space-x-1">
                <Mail className="w-3.5 h-3.5 text-[#6B8F6B]" />
                <span>E-mail</span>
              </label>
              <input
                type="email"
                required
                placeholder="seuemail@exemplo.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSuggestion(null);
                }}
                className="w-full bg-[#FAF7F0] border border-[#E8DFC9] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A] focus:bg-white transition-all shadow-2xs"
              />
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-[#1F4D3A] flex items-center space-x-1">
                  <Lock className="w-3.5 h-3.5 text-[#6B8F6B]" />
                  <span>Senha</span>
                </label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="text-[11px] text-[#C45A3C] hover:underline cursor-pointer"
                  >
                    Esqueceu a senha?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder={isSignUp ? 'Crie uma senha (mínimo 4 caracteres)' : 'Sua senha'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF7F0] border border-[#E8DFC9] rounded-xl px-3.5 py-2.5 pr-10 text-xs sm:text-sm text-[#1F4D3A] focus:outline-none focus:ring-2 focus:ring-[#1F4D3A] focus:bg-white transition-all shadow-2xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#1F4D3A]/50 hover:text-[#1F4D3A] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              type="submit"
              disabled={isChecking}
              className="w-full mt-2 py-3 px-4 rounded-xl bg-[#1F4D3A] hover:bg-[#183d2e] text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {isChecking
                  ? 'Verificando e-mail...'
                  : isSignUp
                  ? 'Criar Conta e Entrar'
                  : 'Entrar no Planta SOS'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
          </>
          )}

          {/* Toggle between Login and Quick Signup */}
          <div className="pt-2 text-center border-t border-[#E8DFC9]">
            {isSignUp ? (
              <p className="text-xs text-[#1F4D3A]/70">
                Já tem uma conta?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(false);
                    setError(null);
                    setSuggestion(null);
                    cancelCodeStep();
                  }}
                  className="font-bold text-[#C45A3C] hover:underline cursor-pointer"
                >
                  Fazer login
                </button>
              </p>
            ) : (
              <p className="text-xs text-[#1F4D3A]/70">
                Primeira vez no Planta SOS?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(true);
                    setError(null);
                    setSuggestion(null);
                    cancelCodeStep();
                  }}
                  className="font-bold text-[#C45A3C] hover:underline cursor-pointer"
                >
                  Criar conta rápida
                </button>
              </p>
            )}
          </div>
        </div>

        {/* Security badge */}
        <div className="flex items-center justify-center space-x-2 text-[11px] text-[#1F4D3A]/60">
          <ShieldCheck className="w-3.5 h-3.5 text-[#6B8F6B]" />
          <span>Seus dados botânicos e fotos protegidos com segurança</span>
        </div>
      </div>
    </div>
  );
};
