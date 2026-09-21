import React from 'react';
import { 
  Camera, 
  FlaskConical, 
  Heart, 
  Bell, 
  Sparkles, 
  ArrowRight, 
  FileText, 
  Droplets
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../utils/languageContext';

interface AppIntroScreenProps {
  onEnterApp: () => void;
}

export const AppIntroScreen: React.FC<AppIntroScreenProps> = ({ onEnterApp }) => {
  const { t } = useLanguage();

  const features = [
    {
      icon: Camera,
      iconBg: 'bg-[#1F4D3A]',
      title: t.introFeature1Title,
      badge: 'Espécie & Idade',
      desc: t.introFeature1Desc,
    },
    {
      icon: FlaskConical,
      iconBg: 'bg-[#C45A3C]',
      title: t.introFeature2Title,
      badge: 'Fitopatologia Avançada',
      desc: t.introFeature2Desc,
    },
    {
      icon: Droplets,
      iconBg: 'bg-[#6B8F6B]',
      title: t.introFeature3Title,
      badge: 'Tratamentos Sem Veneno',
      desc: t.introFeature3Desc,
    },
    {
      icon: Heart,
      iconBg: 'bg-emerald-700',
      title: t.introFeature4Title,
      badge: 'Linguagem Simples & Afetuosa',
      desc: t.introFeature4Desc,
    },
    {
      icon: Bell,
      iconBg: 'bg-amber-600',
      title: t.introFeature5Title,
      badge: 'Rotina Sem Esquecimentos',
      desc: t.introFeature5Desc,
    },
    {
      icon: FileText,
      iconBg: 'bg-teal-700',
      title: t.introFeature6Title,
      badge: 'Compartilhe no WhatsApp',
      desc: t.introFeature6Desc,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8F5EE] text-[#1F4D3A] flex flex-col justify-between selection:bg-[#6B8F6B]/30">
      {/* Top Bar */}
      <header className="py-4 px-6 border-b border-[#E8DFC9] bg-white/70 backdrop-blur-xs sticky top-0 z-20">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <PlantaSosLogo size={36} showTagline={false} />
          
          <div className="flex items-center space-x-3">
            <LanguageSelector />
            <button
              onClick={onEnterApp}
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-[#1F4D3A] hover:bg-[#16382a] text-[#F8F5EE] text-xs sm:text-sm font-semibold transition-all shadow-xs hover:shadow cursor-pointer"
            >
              <span>{t.introCta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Container */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full bg-[#6B8F6B]/15 text-[#1F4D3A] text-xs font-semibold border border-[#6B8F6B]/30">
            <Sparkles className="w-3.5 h-3.5 text-[#6B8F6B]" />
            <span>{t.introBadge}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-bold font-serif text-[#1F4D3A] tracking-tight leading-tight">
            {t.introHeroTitle}
          </h1>

          <p className="text-base sm:text-lg text-[#1F4D3A]/85 leading-relaxed max-w-2xl mx-auto">
            {t.introHeroSubtitle}
          </p>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-6 border border-[#E8DFC9] shadow-xs hover:shadow-md transition-all space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className={`w-11 h-11 rounded-xl ${item.iconBg} text-white flex items-center justify-center shadow-xs`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF7F0] border border-[#E8DFC9] text-[#8C7E6A]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#1F4D3A]">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-[#1F4D3A]/80 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Big Entry Call to Action */}
        <div className="bg-gradient-to-br from-[#1F4D3A] via-[#163b2c] to-[#0f281e] text-[#F8F5EE] rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-md relative overflow-hidden">
          <div className="max-w-xl mx-auto space-y-3">
            <div className="flex justify-center">
              <PlantaSosLogo size={48} showTagline={true} tagline="PLANTAS BEM, DIAS MELHORES" variant="vertical" />
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold font-serif tracking-tight pt-2">
              Pronto para salvar e cuidar das suas plantas?
            </h2>

            <p className="text-sm text-[#F8F5EE]/80 leading-relaxed">
              Para entrar no app a assinatura é <strong>R$ 14,99</strong> com <strong>7 dias grátis de teste</strong>. Escolha a seguir sua opção com ou sem os 7 dias grátis!
            </p>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-[#C45A3C] hover:bg-[#B04C30] text-white font-bold text-base transition-all shadow-lg hover:shadow-xl flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>{t.introCta}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <p className="text-[11px] text-[#F8F5EE]/70">
            R$ 14,99 após 7 dias de degustação livre • Cancele quando quiser • Ou pague direto se preferir
          </p>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-[#F8F5EE] border-t border-[#E8DFC9] py-6 text-center text-xs text-[#1F4D3A]/60">
        <p>Planta SOS • Plantas bem, dias melhores • Todos os direitos reservados</p>
      </footer>
    </div>
  );
};
