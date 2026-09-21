import React from 'react';
import { Camera, Leaf, BookOpen, RotateCcw, Sparkles, ShieldCheck } from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../utils/languageContext';

interface NavbarProps {
  currentTab: 'diagnose' | 'garden';
  onSelectTab: (tab: 'diagnose' | 'garden') => void;
  onOpenGuide: () => void;
  onOpenIntro?: () => void;
  onOpenPlan?: () => void;
  planStatus?: 'trial' | 'paid' | null;
  gardenCount: number;
  hasActiveDiagnosis: boolean;
  onResetDiagnosis: () => void;
  userName?: string;
  onOpenLogin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  onOpenGuide,
  onOpenIntro,
  onOpenPlan,
  planStatus,
  gardenCount,
  hasActiveDiagnosis,
  onResetDiagnosis,
  userName = '',
  onOpenLogin,
}) => {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 bg-[#F8F5EE]/95 backdrop-blur-md border-b border-[#E8DFC9]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand */}
        <div 
          onClick={() => {
            onResetDiagnosis();
            onSelectTab('diagnose');
          }}
          className="flex items-center cursor-pointer group"
          title="Ir para o início / Planta SOS"
        >
          <PlantaSosLogo size={36} showTagline={false} />
        </div>

        {/* Navigation Tabs & Controls */}
        <div className="flex items-center space-x-1.5 sm:space-x-2">
          {/* Aba Diagnosticar */}
          <button
            onClick={() => {
              if (currentTab === 'diagnose' && hasActiveDiagnosis) {
                onResetDiagnosis();
              } else {
                onSelectTab('diagnose');
              }
            }}
            className={`flex items-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
              currentTab === 'diagnose' && !hasActiveDiagnosis
                ? 'bg-[#1F4D3A] text-[#F8F5EE] shadow-xs'
                : 'text-[#1F4D3A] hover:bg-[#EAE2D2]/70'
            }`}
            title="Diagnosticar por foto ou sintomas"
          >
            <Camera className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.navDiagnose}</span>
          </button>

          {/* Aba Reiniciar / Novo Diagnóstico se ativo */}
          {hasActiveDiagnosis && (
            <button
              onClick={onResetDiagnosis}
              className="flex items-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-bold text-[#C45A3C] bg-[#C45A3C]/10 hover:bg-[#C45A3C]/20 border border-[#C45A3C]/30 transition-all shadow-2xs cursor-pointer"
              title="Fazer novo diagnóstico"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#C45A3C]" />
              <span>{t.navNewDiagnosis}</span>
            </button>
          )}

          {/* Aba Meu Jardim */}
          <button
            onClick={() => onSelectTab('garden')}
            className={`flex items-center space-x-1.5 px-3 sm:px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer relative ${
              currentTab === 'garden'
                ? 'bg-[#1F4D3A] text-[#F8F5EE] shadow-xs'
                : 'text-[#1F4D3A] hover:bg-[#EAE2D2]/70'
            }`}
            title="Ver plantas salvas e lembretes de rega"
          >
            <Leaf className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.navGarden}</span>
            {gardenCount > 0 && (
              <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                currentTab === 'garden' ? 'bg-[#6B8F6B] text-[#F8F5EE]' : 'bg-[#6B8F6B]/25 text-[#1F4D3A]'
              }`}>
                {gardenCount}
              </span>
            )}
          </button>

          {/* Guia de Fotos */}
          <button
            onClick={onOpenGuide}
            className="hidden md:flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F4D3A] hover:bg-[#EAE2D2]/70 transition-all border border-[#E8DFC9] cursor-pointer"
            title="Dicas de iluminação e foco para fotos de plantas"
          >
            <BookOpen className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.navPhotoGuide}</span>
          </button>

          {/* O que o app faz? */}
          {onOpenIntro && (
            <button
              onClick={onOpenIntro}
              className="flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#1F4D3A] bg-[#6B8F6B]/10 hover:bg-[#6B8F6B]/20 border border-[#6B8F6B]/30 transition-all cursor-pointer"
              title="Conheça tudo o que o Planta SOS faz"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#6B8F6B]" />
              <span className="hidden sm:inline">{t.navWhatAppDoes}</span>
              <span className="sm:hidden">{t.navFeaturesShort}</span>
            </button>
          )}

          {/* Plan / Subscription Status Badge */}
          {onOpenPlan && (
            <button
              onClick={onOpenPlan}
              className={`hidden sm:flex items-center space-x-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-all border cursor-pointer ${
                planStatus === 'paid'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                  : 'bg-[#C45A3C]/10 text-[#C45A3C] border-[#C45A3C]/30 hover:bg-[#C45A3C]/20'
              }`}
              title="Clique para gerenciar seu plano ou efetuar pagamento"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{planStatus === 'paid' ? t.navPlanPro : t.navPlanDefault}</span>
            </button>
          )}

          {/* User Profile / Login Link */}
          {userName ? (
            <button
              onClick={onOpenLogin}
              className="flex items-center space-x-1.5 px-2.5 py-1 bg-white border border-[#E8DFC9] rounded-xl text-xs font-semibold text-[#1F4D3A] hover:bg-[#FAF7F0] transition-colors cursor-pointer shadow-2xs"
              title="Conta logada - Clique para gerenciar"
            >
              <div className="w-5 h-5 rounded-full bg-[#1F4D3A] text-white text-[10px] font-bold flex items-center justify-center">
                {userName.charAt(0).toUpperCase()}
              </div>
              <span className="hidden sm:inline max-w-[90px] truncate">{userName}</span>
            </button>
          ) : onOpenLogin ? (
            <button
              onClick={onOpenLogin}
              className="text-xs font-semibold text-[#1F4D3A] hover:text-[#C45A3C] px-2 py-1 cursor-pointer"
            >
              {t.navLogin}
            </button>
          ) : null}

          {/* Selector de Línguas */}
          <LanguageSelector />
        </div>
      </div>
    </header>
  );
};
