import React, { useState } from 'react';
import { 
  Sun, 
  Droplets, 
  Sparkles, 
  ThermometerSnowflake, 
  Flower2, 
  Leaf, 
  Wind, 
  ChevronDown, 
  ChevronUp, 
  Info,
  Calendar,
  Check
} from 'lucide-react';
import { SeasonKey, SEASONS, SeasonInfo } from '../utils/seasonalCare';

interface SeasonalCareBannerProps {
  currentSeason: SeasonKey;
  selectedSeason: SeasonKey;
  onSelectSeason: (season: SeasonKey) => void;
  onApplyAllRecommendations?: () => void;
  hasPlants: boolean;
}

export const SeasonalCareBanner: React.FC<SeasonalCareBannerProps> = ({
  currentSeason,
  selectedSeason,
  onSelectSeason,
  onApplyAllRecommendations,
  hasPlants,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [appliedNotification, setAppliedNotification] = useState<boolean>(false);

  const activeSeasonData: SeasonInfo = SEASONS[selectedSeason];
  const isCurrentRealSeason = currentSeason === selectedSeason;

  const handleApplyAll = () => {
    if (onApplyAllRecommendations) {
      onApplyAllRecommendations();
      setAppliedNotification(true);
      setTimeout(() => setAppliedNotification(false), 3000);
    }
  };

  const getSeasonIcon = (key: SeasonKey, className: string = 'w-4 h-4') => {
    switch (key) {
      case 'spring':
        return <Flower2 className={className} />;
      case 'summer':
        return <Sun className={className} />;
      case 'autumn':
        return <Leaf className={className} />;
      case 'winter':
        return <ThermometerSnowflake className={className} />;
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden transition-all">
      {/* Banner Top Header */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-gradient-to-r from-stone-50 to-white border-b border-stone-100">
        <div className="flex items-center space-x-3">
          <div className={`p-2.5 rounded-xl border ${activeSeasonData.badgeColor} shadow-xs`}>
            {getSeasonIcon(selectedSeason, 'w-5 h-5')}
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-serif font-bold text-base text-stone-900">
                Guia Sazonal: {activeSeasonData.name}
              </h2>
              {isCurrentRealSeason && (
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  Estação Atual
                </span>
              )}
            </div>
            <p className="text-xs text-stone-500 mt-0.5 flex items-center space-x-1.5">
              <span>{activeSeasonData.tagline}</span>
              <span>•</span>
              <span className="text-[11px] text-stone-400">{activeSeasonData.period}</span>
            </p>
          </div>
        </div>

        {/* Season Selector Tabs */}
        <div className="flex items-center space-x-1 bg-stone-100/80 p-1 rounded-xl w-full sm:w-auto overflow-x-auto">
          {(Object.keys(SEASONS) as SeasonKey[]).map((key) => {
            const season = SEASONS[key];
            const isSelected = selectedSeason === key;
            const isReal = currentSeason === key;

            return (
              <button
                key={key}
                onClick={() => onSelectSeason(key)}
                className={`flex-1 sm:flex-initial px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all relative ${
                  isSelected
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-white/60'
                }`}
                title={`${season.name} (${season.period})`}
              >
                {getSeasonIcon(key, `w-3.5 h-3.5 ${isSelected ? 'text-emerald-700' : 'text-stone-400'}`)}
                <span>{season.name}</span>
                {isReal && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ml-0.5" title="Estação atual do calendário" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Details */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <p className="text-stone-600 font-medium">
            O clima altera a velocidade com que o solo seca e o ritmo biológico das plantas. Veja o que adaptar:
          </p>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-stone-500 hover:text-stone-800 flex items-center space-x-1 font-semibold ml-2 shrink-0"
          >
            <span>{isExpanded ? 'Recolher' : 'Ver Dicas'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {isExpanded && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {/* 1. Rega */}
            <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-100 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-sky-900 font-bold text-xs">
                <Droplets className="w-4 h-4 text-sky-600" />
                <span>Rega Sazonal</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                {activeSeasonData.generalTips.watering}
              </p>
            </div>

            {/* 2. Adubação */}
            <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-100 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-amber-900 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Nutrição & Adubo</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                {activeSeasonData.generalTips.fertilizer}
              </p>
            </div>

            {/* 3. Luz & Posição */}
            <div className="p-3 rounded-xl bg-orange-50/60 border border-orange-100 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-orange-900 font-bold text-xs">
                <Sun className="w-4 h-4 text-orange-600" />
                <span>Luz & Localização</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                {activeSeasonData.generalTips.sunlight}
              </p>
            </div>

            {/* 4. Manutenção & Poda */}
            <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-100 space-y-1.5">
              <div className="flex items-center space-x-1.5 text-emerald-900 font-bold text-xs">
                <Leaf className="w-4 h-4 text-emerald-600" />
                <span>Podas & Limpeza</span>
              </div>
              <p className="text-[11px] text-stone-600 leading-relaxed">
                {activeSeasonData.generalTips.maintenance}
              </p>
            </div>
          </div>
        )}

        {/* Action bar to sync seasonal watering */}
        {hasPlants && onApplyAllRecommendations && (
          <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center space-x-2 text-stone-600 text-xs">
              <Info className="w-4 h-4 text-stone-400 shrink-0" />
              <span>
                Deseja sincronizar o intervalo de rega das suas plantas cadastradas com as necessidades do <strong>{activeSeasonData.name}</strong>?
              </span>
            </div>

            <div className="shrink-0 w-full sm:w-auto">
              <button
                onClick={handleApplyAll}
                className="w-full sm:w-auto px-3.5 py-1.5 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center justify-center space-x-1.5 transition-all"
              >
                {appliedNotification ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Intervalos Atualizados!</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>Ajustar Regas para o {activeSeasonData.name}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
