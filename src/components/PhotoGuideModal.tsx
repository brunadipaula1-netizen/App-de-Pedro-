import React from 'react';
import { Camera, Sun, Focus, ZoomIn, CheckCircle2, AlertTriangle, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { useLanguage } from '../utils/languageContext';

interface PhotoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const PhotoGuideModal: React.FC<PhotoGuideModalProps> = ({ isOpen, onClose }) => {
  const { t } = useLanguage();
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-stone-200"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between p-6 bg-[#1F4D3A] text-[#F8F5EE] rounded-t-2xl">
            <div className="flex items-center space-x-3">
              <PlantaSosLogo size={40} variant="horizontal" />
              <div>
                <h2 className="text-xl font-bold font-serif tracking-wide text-[#F8F5EE]">
                  {t.guideTitle}
                </h2>
                <p className="text-xs text-[#EAE2D2] font-sans">
                  Como tirar a melhor foto para acolher e diagnosticar sua plantinha com precisão
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-[#EAE2D2] hover:text-[#F8F5EE] hover:bg-[#183d2e] rounded-full transition-colors cursor-pointer"
              aria-label={t.guideClose}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 text-stone-700 text-sm">
            <div className="grid sm:grid-cols-2 gap-4">
              {/* Tip 1 */}
              <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 flex flex-col justify-between">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                    <Focus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-900 text-base mb-1">
                      1. Foco Nítido no Sintoma
                    </h3>
                    <p className="text-stone-600 leading-relaxed text-xs">
                      Aproxime a câmera a cerca de 15 a 30 cm da folha com manchas, mordidas de insetos ou pó branco. Evite fotos tremidas ou fora de foco.
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  Permite detectar fungos e pragas diminutas
                </div>
              </div>

              {/* Tip 2 */}
              <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 flex flex-col justify-between">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                    <Sun className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-900 text-base mb-1">
                      2. Boa Iluminação Natural
                    </h3>
                    <p className="text-stone-600 leading-relaxed text-xs">
                      Prefira a luz natural do dia, perto de janelas ou ao ar livre. Evite flash direto (que apaga a cor real das folhas) e ambientes escuros.
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  Preserva a tonalidade real do verde e do amarelado
                </div>
              </div>

              {/* Tip 3 */}
              <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 flex flex-col justify-between">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-900 text-base mb-1">
                      3. Enquadre o Caule para Idade
                    </h3>
                    <p className="text-stone-600 leading-relaxed text-xs">
                      Para que a IA consiga estimar a idade aproximada, procure enquadrar a base do caule, a grossura dos galhos e a proporção com o vaso.
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  Lignificação e nós revelam os anos da planta
                </div>
              </div>

              {/* Tip 4 */}
              <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 flex flex-col justify-between">
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                    <ZoomIn className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-stone-900 text-base mb-1">
                      4. Olhe o Verso da Folha
                    </h3>
                    <p className="text-stone-600 leading-relaxed text-xs">
                      Cochonilhas, ácaros e pulgões frequentemente ficam escondidos embaixo das folhas. Se suspeitar de pragas, vire a folha e tire uma foto!
                    </p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-stone-200/60 flex items-center text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="w-4 h-4 mr-1.5 shrink-0" />
                  Detecta colônias de parasitas ocultos
                </div>
              </div>
            </div>

            {/* Dos and Don'ts */}
            <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200/70">
              <h4 className="font-semibold text-amber-900 flex items-center mb-2 text-sm">
                <AlertTriangle className="w-4 h-4 mr-2 text-amber-600" />
                O que evitar para não confundir o diagnóstico:
              </h4>
              <ul className="list-disc list-inside space-y-1 text-xs text-amber-800">
                <li>Não tire fotos de longe mostrando vários vasos juntos no mesmo plano.</li>
                <li>Evite filtros de cor do Instagram ou embelezamento que alterem os tons da planta.</li>
                <li>Não corte demais a folha; mantenha um pedaço da borda e nervura para contexto botânico.</li>
              </ul>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 bg-stone-50 border-t border-stone-200 flex justify-end">
            <button
              onClick={onClose}
              className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-medium shadow-sm transition-all cursor-pointer"
            >
              {t.guideGotIt}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
