import React, { useState } from 'react';
import { 
  ShieldAlert, 
  FlaskConical, 
  Check, 
  AlertTriangle, 
  Sparkles, 
  Scissors, 
  Wind, 
  Droplet, 
  Info,
  Layers,
  HelpCircle,
  Clock,
  BookOpen
} from 'lucide-react';
import { PlantDiagnosisResult } from '../types';

interface FungalTreatmentCardProps {
  fungalAnalysis: NonNullable<PlantDiagnosisResult['fungalAnalysis']>;
  plantName: string;
}

export const FungalTreatmentCard: React.FC<FungalTreatmentCardProps> = ({
  fungalAnalysis,
  plantName,
}) => {
  const [activeRecipeIndex, setActiveRecipeIndex] = useState<number>(0);
  const [appliedRecipes, setAppliedRecipes] = useState<Record<number, boolean>>({});

  const toggleApplied = (index: number) => {
    setAppliedRecipes((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const isFungus = fungalAnalysis.isFungusDetected;
  const recipes = fungalAnalysis.naturalTreatments || [];
  const currentRecipe = recipes[activeRecipeIndex] || recipes[0];

  const getRiskBadge = (risk?: string) => {
    switch (risk) {
      case 'alto':
        return {
          label: 'Risco Alto de Contágio para Outras Plantas',
          color: 'bg-rose-100 text-rose-800 border-rose-300',
        };
      case 'moderado':
        return {
          label: 'Risco Moderado de Dispersão',
          color: 'bg-amber-100 text-amber-800 border-amber-300',
        };
      case 'baixo':
        return {
          label: 'Risco Baixo / Dispersão Lenta',
          color: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        };
      default:
        return {
          label: 'Sem Risco de Contágio Ativo',
          color: 'bg-stone-100 text-stone-700 border-stone-200',
        };
    }
  };

  const riskBadge = getRiskBadge(fungalAnalysis.riskToOtherPlants);

  return (
    <div id="fungal-treatment-section" className="bg-[#FAF7F0] border-2 border-[#C45A3C]/40 rounded-2xl shadow-sm overflow-hidden animate-fadeIn space-y-0">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#C45A3C] via-[#B85236] to-[#9C3E26] text-white p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start sm:items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-white/15 backdrop-blur-xs text-white shrink-0">
            <FlaskConical className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                {isFungus ? 'Fungo Identificado 🔬' : 'Sanidade Fúngica Avaliada'}
              </span>
              <span className="text-xs text-amber-100 font-medium hidden sm:inline">
                • Fitopatologia Botânica
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold font-serif mt-1">
              {isFungus
                ? `${fungalAnalysis.fungusCommonName || 'Fungo Patogênico Detectado'}`
                : 'Nenhum Fungo Detectado na Planta'}
            </h2>
            {fungalAnalysis.fungusScientificName && (
              <p className="text-xs text-amber-100 italic">
                Agente causal: {fungalAnalysis.fungusScientificName}
              </p>
            )}
          </div>
        </div>

        {/* Risk Pill */}
        {isFungus && (
          <span className={`text-[11px] font-bold px-3 py-1.5 rounded-full border shadow-2xs self-start sm:self-auto ${riskBadge.color}`}>
            {riskBadge.label}
          </span>
        )}
      </div>

      <div className="p-5 sm:p-7 space-y-6">
        {/* If NO fungus was detected */}
        {!isFungus ? (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-start space-x-3 text-emerald-950">
            <span className="p-2 rounded-lg bg-emerald-600 text-white shrink-0">
              <Check className="w-5 h-5" />
            </span>
            <div className="text-xs sm:text-sm space-y-1">
              <p className="font-bold text-emerald-900">
                Folhagem livre de colônias de fungos!
              </p>
              <p className="text-emerald-800 leading-relaxed">
                Não foram identificados sinais visíveis de oídio, míldio, ferrugem ou manchas fúngicas ativas na {plantName}. Continue mantendo boa aeração e evite molhar a folhagem durante as regas para prevenir o surgimento de esporos.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Visual Symptoms Identified */}
            {fungalAnalysis.fungalSymptomsIdentified && fungalAnalysis.fungalSymptomsIdentified.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1F4D3A] flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-[#C45A3C]" />
                  <span>Sinais do Fungo Identificados na Planta:</span>
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  {fungalAnalysis.fungalSymptomsIdentified.map((symptom, idx) => (
                    <div
                      key={idx}
                      className="flex items-start text-xs text-[#1F4D3A] bg-white p-3 rounded-xl border border-[#E8DFC9] shadow-2xs"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#C45A3C] mt-1.5 mr-2.5 shrink-0" />
                      <span className="leading-relaxed">{symptom}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Natural Treatments / Home Recipes */}
            {recipes.length > 0 && (
              <div className="space-y-3 bg-white rounded-2xl border border-[#E8DFC9] p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8DFC9] pb-3">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#1F4D3A] flex items-center space-x-2">
                      <span className="p-1.5 rounded-lg bg-[#C45A3C]/10 text-[#C45A3C]">
                        <FlaskConical className="w-4 h-4" />
                      </span>
                      <span>Receitas Caseiras &amp; Orgânicas Para Eliminar o Fungo</span>
                    </h3>
                    <p className="text-xs text-[#1F4D3A]/70 mt-0.5">
                      Tratamentos botânicos seguros que não agridem sua planta nem o meio ambiente
                    </p>
                  </div>

                  {/* Recipe Tabs */}
                  {recipes.length > 1 && (
                    <div className="flex flex-wrap gap-1">
                      {recipes.map((r, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveRecipeIndex(idx)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                            activeRecipeIndex === idx
                              ? 'bg-[#C45A3C] text-white shadow-2xs'
                              : 'bg-[#F8F5EE] text-[#1F4D3A] hover:bg-[#EAE2D2]'
                          }`}
                        >
                          Receita #{idx + 1}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Active Recipe Card */}
                {currentRecipe && (
                  <div className="space-y-4 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h4 className="font-bold text-[#1F4D3A] text-base font-serif">
                        {currentRecipe.recipeName}
                      </h4>
                      <span className="text-[11px] font-semibold text-[#C45A3C] bg-[#C45A3C]/10 px-2.5 py-1 rounded-full self-start sm:self-auto">
                        Frequência: {currentRecipe.frequency}
                      </span>
                    </div>

                    {/* Ingredients */}
                    <div className="p-3.5 rounded-xl bg-[#F8F5EE] border border-[#E8DFC9] space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#C45A3C] flex items-center space-x-1">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Ingredientes &amp; Proporções:</span>
                      </p>
                      <p className="text-xs sm:text-sm font-medium text-[#1F4D3A]">
                        {currentRecipe.ingredients}
                      </p>
                    </div>

                    {/* Preparation & Application */}
                    <div className="p-3.5 rounded-xl bg-white border border-[#E8DFC9] space-y-1.5 shadow-2xs">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1F4D3A] flex items-center space-x-1">
                        <Droplet className="w-3.5 h-3.5 text-[#6B8F6B]" />
                        <span>Modo de Preparo &amp; Aplicação:</span>
                      </p>
                      <p className="text-xs sm:text-sm text-[#1F4D3A]/90 leading-relaxed">
                        {currentRecipe.preparationAndApplication}
                      </p>
                    </div>

                    {/* Action button: mark as completed / prepared */}
                    <div className="pt-1 flex items-center justify-between">
                      <button
                        onClick={() => toggleApplied(activeRecipeIndex)}
                        className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                          appliedRecipes[activeRecipeIndex]
                            ? 'bg-emerald-700 text-white shadow-2xs'
                            : 'bg-[#F8F5EE] text-[#1F4D3A] hover:bg-[#EAE2D2] border border-[#E8DFC9]'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                        <span>
                          {appliedRecipes[activeRecipeIndex]
                            ? 'Receita Aplicada na Planta! ✓'
                            : 'Marcar que já apliquei este tratamento'}
                        </span>
                      </button>

                      <span className="text-[11px] text-[#1F4D3A]/60 italic hidden sm:inline">
                        Borrife sempre no final da tarde
                      </span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Cultural Control Tips (Manejo Sanitário) */}
            {fungalAnalysis.culturalControlTips && fungalAnalysis.culturalControlTips.length > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200/80 space-y-3">
                <div className="flex items-center space-x-2 text-amber-950 font-bold text-xs sm:text-sm">
                  <Scissors className="w-4 h-4 text-amber-700" />
                  <span>Práticas Obrigatórias de Manejo para Barrar o Fungo:</span>
                </div>
                <div className="space-y-2">
                  {fungalAnalysis.culturalControlTips.map((tip, idx) => (
                    <div
                      key={idx}
                      className="flex items-start text-xs text-amber-900 bg-white/80 p-2.5 rounded-xl border border-amber-200/60 leading-relaxed"
                    >
                      <span className="w-5 h-5 rounded-full bg-amber-200 text-amber-800 text-[11px] font-bold flex items-center justify-center mr-2.5 shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{tip}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
