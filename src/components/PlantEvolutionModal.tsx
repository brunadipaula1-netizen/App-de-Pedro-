import React, { useState, useRef } from 'react';
import {
  X,
  ArrowLeftRight,
  Columns2,
  TrendingUp,
  TrendingDown,
  Calendar,
  Camera,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Activity,
  Maximize2
} from 'lucide-react';
import { GardenPlant, HealthLogEntry } from '../types';
import { INITIAL_SAMPLE_PHOTOS } from '../data/samplePlants';

interface PlantEvolutionModalProps {
  isOpen: boolean;
  plant: GardenPlant | null;
  onClose: () => void;
  onUpdatePlantLatestPhoto?: (plantId: string, newPhotoDataUrl: string, note?: string) => void;
}

export const PlantEvolutionModal: React.FC<PlantEvolutionModalProps> = ({
  isOpen,
  plant,
  onClose,
  onUpdatePlantLatestPhoto
}) => {
  const [viewMode, setViewMode] = useState<'side-by-side' | 'slider'>('side-by-side');
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [uploadSuccess, setUploadSuccess] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sliderContainerRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !plant) return null;

  // Resolve initial and latest photo URLs
  const initialPhotoUrl =
    plant.initialImageUrl ||
    INITIAL_SAMPLE_PHOTOS[plant.id] ||
    plant.imageUrl;

  const latestPhotoUrl = plant.latestImageUrl || plant.imageUrl;

  // Resolve health history entries
  const history = plant.healthHistory || [];
  const initialEntry: HealthLogEntry = history[0] || {
    id: 'initial',
    timestamp: plant.addedAt,
    dateStr: plant.initialDiagnosisDate || new Date(plant.addedAt).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    score: plant.healthStatus === 'healthy' ? 90 : plant.healthStatus === 'warning' ? 65 : 40,
    status: plant.healthStatus,
    note: 'Primeiro diagnóstico registrado'
  };

  const latestEntry: HealthLogEntry = history[history.length - 1] || initialEntry;

  const initialScore = initialEntry.score;
  const latestScore = latestEntry.score;
  const scoreDiff = latestScore - initialScore;
  const isImproved = scoreDiff > 0;
  const isDeclined = scoreDiff < 0;

  // Days between first and latest
  const daysDiff = Math.max(
    1,
    Math.round((latestEntry.timestamp - initialEntry.timestamp) / (1000 * 60 * 60 * 24))
  );

  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      handleSliderMove(e.clientX);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      if (onUpdatePlantLatestPhoto) {
        onUpdatePlantLatestPhoto(plant.id, dataUrl, 'Nova foto recente registrada pelo tutor');
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-stone-200">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/90 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-900 shadow-2xs">
              <Columns2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-stone-900 text-base">
                  Evolução da Planta: {plant.name}
                </h3>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  {daysDiff}d de acompanhamento
                </span>
              </div>
              <p className="text-xs text-stone-500 italic">
                {plant.speciesCommon} ({plant.speciesScientific})
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-xl transition-colors cursor-pointer"
            title="Fechar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Evolution Health Status Bar */}
        <div className="px-4 sm:px-6 py-3 bg-stone-100/60 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1.5">
              <span className="text-stone-500 font-medium">Índice Inicial:</span>
              <span className="font-bold text-stone-800 bg-white px-2 py-0.5 rounded-md border border-stone-200">
                {initialScore}%
              </span>
            </div>

            <ArrowLeftRight className="w-3.5 h-3.5 text-stone-400" />

            <div className="flex items-center space-x-1.5">
              <span className="text-stone-500 font-medium">Índice Atual:</span>
              <span className="font-bold text-stone-900 bg-white px-2 py-0.5 rounded-md border border-stone-200">
                {latestScore}%
              </span>
            </div>
          </div>

          {/* Differential Tag */}
          <div className="flex items-center space-x-2">
            {isImproved ? (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-emerald-800 bg-emerald-100 border border-emerald-300 font-bold text-xs">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5 text-emerald-700" />
                <span>Melhora de +{scoreDiff}%</span>
              </span>
            ) : isDeclined ? (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-rose-800 bg-rose-100 border border-rose-300 font-bold text-xs">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5 text-rose-700" />
                <span>Declínio de {scoreDiff}%</span>
              </span>
            ) : (
              <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-stone-700 bg-stone-200 border border-stone-300 font-bold text-xs">
                <Activity className="w-3.5 h-3.5 mr-0.5 text-stone-600" />
                <span>Quadro Estável (0% variação)</span>
              </span>
            )}
          </div>
        </div>

        {/* View Mode Switcher */}
        <div className="px-4 sm:px-6 pt-3 flex items-center justify-between border-b border-stone-100 pb-2">
          <div className="flex items-center space-x-1.5 bg-stone-100 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('side-by-side')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                viewMode === 'side-by-side'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Comparativo Lado a Lado</span>
            </button>

            <button
              onClick={() => setViewMode('slider')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
                viewMode === 'slider'
                  ? 'bg-white text-stone-900 shadow-2xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              <span>Deslizador Antes / Depois</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 shadow-2xs transition-colors cursor-pointer"
              title="Carregar uma nova foto tirada hoje"
            >
              <Camera className="w-3.5 h-3.5 text-emerald-400" />
              <span>Atualizar Foto Recente</span>
            </button>
          </div>
        </div>

        {uploadSuccess && (
          <div className="mx-4 sm:mx-6 mt-2 p-2 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Foto mais recente atualizada com sucesso no comparativo!</span>
          </div>
        )}

        {/* Modal Main Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {viewMode === 'side-by-side' ? (
            /* Side-by-side comparative cards */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* First Diagnosis Photo Card */}
              <div className="bg-stone-50 rounded-2xl border border-stone-200 overflow-hidden flex flex-col shadow-2xs">
                <div className="p-3 bg-stone-100/90 border-b border-stone-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      Primeiro Diagnóstico
                    </span>
                    <h4 className="font-bold text-stone-900 text-xs flex items-center space-x-1.5 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-stone-500" />
                      <span>{plant.initialDiagnosisDate || initialEntry.dateStr}</span>
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      initialEntry.status === 'healthy'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : initialEntry.status === 'warning'
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {initialScore}% Vitalidade
                  </span>
                </div>

                <div className="relative h-64 bg-stone-900 flex items-center justify-center overflow-hidden">
                  <img
                    src={initialPhotoUrl}
                    alt={`Primeiro diagnóstico de ${plant.name}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md">
                    Foto Inicial
                  </div>
                </div>

                <div className="p-3 bg-white border-t border-stone-100 text-xs space-y-1">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Observação Inicial
                  </span>
                  <p className="text-stone-700 leading-relaxed italic text-[11px]">
                    "{initialEntry.note || 'Avaliação primária da planta realizada no primeiro escaneamento.'}"
                  </p>
                </div>
              </div>

              {/* Latest Photo Card */}
              <div className="bg-emerald-50/40 rounded-2xl border border-emerald-200/90 overflow-hidden flex flex-col shadow-2xs">
                <div className="p-3 bg-emerald-100/60 border-b border-emerald-200/90 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                      Foto Mais Recente
                    </span>
                    <h4 className="font-bold text-stone-900 text-xs flex items-center space-x-1.5 mt-0.5">
                      <Clock className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{plant.latestPhotoDate || latestEntry.dateStr}</span>
                    </h4>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      latestEntry.status === 'healthy'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : latestEntry.status === 'warning'
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-rose-100 text-rose-900 border-rose-300'
                    }`}
                  >
                    {latestScore}% Vitalidade
                  </span>
                </div>

                <div className="relative h-64 bg-stone-900 flex items-center justify-center overflow-hidden">
                  <img
                    src={latestPhotoUrl}
                    alt={`Foto mais recente de ${plant.name}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 bg-emerald-900/80 backdrop-blur-xs text-white text-[10px] font-semibold px-2 py-0.5 rounded-md flex items-center space-x-1">
                    <Sparkles className="w-3 h-3 text-emerald-300" />
                    <span>Registro Mais Recente</span>
                  </div>
                </div>

                <div className="p-3 bg-white border-t border-emerald-100 text-xs space-y-1">
                  <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                    Observação Atual
                  </span>
                  <p className="text-stone-700 leading-relaxed italic text-[11px]">
                    "{latestEntry.note || 'Quadro atualizado com base nos cuidados periódicos e regas.'}"
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Interactive Slider View */
            <div className="space-y-2">
              <div
                ref={sliderContainerRef}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onMouseLeave={() => setIsDragging(false)}
                onMouseMove={handleMouseMove}
                onTouchMove={handleTouchMove}
                className="relative h-80 sm:h-96 w-full rounded-2xl overflow-hidden cursor-ew-resize select-none bg-stone-900 border border-stone-200 shadow-md"
              >
                {/* Background Image: Latest Photo (Right) */}
                <img
                  src={latestPhotoUrl}
                  alt="Mais recente"
                  className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                />

                {/* Foreground Image: Initial Photo (Clipped to sliderPosition) */}
                <div
                  className="absolute inset-y-0 left-0 overflow-hidden pointer-events-none"
                  style={{ width: `${sliderPosition}%` }}
                >
                  <img
                    src={initialPhotoUrl}
                    alt="Primeiro diagnóstico"
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                    style={{
                      width: sliderContainerRef.current?.clientWidth || '100%',
                      maxWidth: 'none'
                    }}
                  />
                </div>

                {/* Vertical Divider Line */}
                <div
                  className="absolute inset-y-0 w-1 bg-white shadow-lg pointer-events-none flex items-center justify-center"
                  style={{ left: `calc(${sliderPosition}% - 2px)` }}
                >
                  <div className="w-8 h-8 rounded-full bg-white text-stone-900 shadow-xl border border-stone-200 flex items-center justify-center -ml-0.5">
                    <ArrowLeftRight className="w-4 h-4 text-emerald-800" />
                  </div>
                </div>

                {/* Floating Badges */}
                <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg border border-stone-700 shadow-md">
                  1º Diagnóstico ({initialEntry.dateStr})
                </div>

                <div className="absolute top-3 right-3 bg-emerald-900/85 backdrop-blur-xs text-white text-[11px] font-bold px-2.5 py-1 rounded-lg border border-emerald-700 shadow-md">
                  Foto Mais Recente ({latestEntry.dateStr})
                </div>

                <div className="absolute bottom-3 inset-x-0 mx-auto w-fit bg-black/60 backdrop-blur-xs text-white text-[10px] px-3 py-1 rounded-full shadow-xs">
                  Arraste horizontalmente para inspecionar as folhas e o caule
                </div>
              </div>
            </div>
          )}

          {/* Historical Evolution Progression Notes */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2.5">
            <h4 className="font-bold text-stone-900 text-xs flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-700" />
              <span>Diário de Evolução &amp; Histórico Clínico</span>
            </h4>

            <div className="space-y-2">
              {history.map((log, index) => (
                <div
                  key={log.id || index}
                  className="p-2.5 rounded-lg bg-white border border-stone-200/80 flex items-start justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-stone-900 text-[11px]">
                        {log.dateStr}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.2 rounded-sm border ${
                          log.status === 'healthy'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : log.status === 'warning'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {log.score}%
                      </span>
                    </div>
                    {log.note && (
                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        {log.note}
                      </p>
                    )}
                  </div>

                  {index === 0 ? (
                    <span className="text-[9px] font-semibold text-stone-500 bg-stone-100 px-1.5 py-0.5 rounded-sm shrink-0">
                      1º Diagnóstico
                    </span>
                  ) : index === history.length - 1 ? (
                    <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-sm border border-emerald-200 shrink-0">
                      Atual
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between">
          <p className="text-[11px] text-stone-500">
            Dica: Registre fotos sob boa iluminação natural para comparações mais precisas.
          </p>

          <button
            onClick={onClose}
            className="px-4 py-2 bg-stone-800 hover:bg-stone-900 text-white rounded-xl text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
          >
            Fechar Comparativo
          </button>
        </div>
      </div>
    </div>
  );
};
