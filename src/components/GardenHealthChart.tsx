import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine
} from 'recharts';
import {
  Activity,
  TrendingUp,
  PlusCircle,
  Calendar,
  Sparkles,
  Heart,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Filter,
  Check,
  ChevronDown,
  Columns2
} from 'lucide-react';
import { GardenPlant, HealthLogEntry, HealthStatus } from '../types';

interface GardenHealthChartProps {
  plants: GardenPlant[];
  onUpdatePlant: (updatedPlant: GardenPlant) => void;
  onOpenEvolution?: (plant: GardenPlant) => void;
}

// Convert a HealthStatus to a standard score
export function getScoreForStatus(status: HealthStatus): number {
  switch (status) {
    case 'healthy':
      return 95;
    case 'warning':
      return 65;
    case 'sick':
      return 30;
    default:
      return 70;
  }
}

// Ensure a plant has at least a realistic baseline history if not yet logged
export function getPlantHistoryWithFallback(plant: GardenPlant): HealthLogEntry[] {
  if (plant.healthHistory && plant.healthHistory.length > 0) {
    return plant.healthHistory;
  }

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const currentScore = getScoreForStatus(plant.healthStatus);

  // Generate plausible historical trajectory leading to current status
  if (plant.healthStatus === 'healthy') {
    return [
      {
        id: `${plant.id}-log-1`,
        timestamp: now - 6 * dayMs,
        dateStr: new Date(now - 6 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 75,
        status: 'warning',
        note: 'Início do acompanhamento e rega orientada'
      },
      {
        id: `${plant.id}-log-2`,
        timestamp: now - 3 * dayMs,
        dateStr: new Date(now - 3 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 85,
        status: 'healthy',
        note: 'Novas brotações e folhas verdes'
      },
      {
        id: `${plant.id}-log-3`,
        timestamp: now,
        dateStr: 'Hoje',
        score: currentScore,
        status: 'healthy',
        note: 'Planta viçosa e saudável'
      }
    ];
  } else if (plant.healthStatus === 'sick') {
    return [
      {
        id: `${plant.id}-log-1`,
        timestamp: now - 6 * dayMs,
        dateStr: new Date(now - 6 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 55,
        status: 'warning',
        note: 'Primeiros sinais de estresse foliar'
      },
      {
        id: `${plant.id}-log-2`,
        timestamp: now - 3 * dayMs,
        dateStr: new Date(now - 3 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 25,
        status: 'sick',
        note: plant.diseaseName ? `Diagnóstico: ${plant.diseaseName}` : 'Sintomas fitossanitários detectados'
      },
      {
        id: `${plant.id}-log-3`,
        timestamp: now,
        dateStr: 'Hoje',
        score: currentScore,
        status: 'sick',
        note: 'Iniciando tratamento e podas de recuperação'
      }
    ];
  } else {
    // warning
    return [
      {
        id: `${plant.id}-log-1`,
        timestamp: now - 5 * dayMs,
        dateStr: new Date(now - 5 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 50,
        status: 'warning',
        note: 'Sinais de desidratação leve'
      },
      {
        id: `${plant.id}-log-2`,
        timestamp: now,
        dateStr: 'Hoje',
        score: currentScore,
        status: 'warning',
        note: 'Ajustando ciclo de rega e luminosidade'
      }
    ];
  }
}

export const GardenHealthChart: React.FC<GardenHealthChartProps> = ({
  plants,
  onUpdatePlant,
  onOpenEvolution
}) => {
  const [selectedPlantId, setSelectedPlantId] = useState<string>('all');
  const [isLogModalOpen, setIsLogModalOpen] = useState<boolean>(false);
  const [logPlantId, setLogPlantId] = useState<string>(plants[0]?.id || '');
  const [logStatus, setLogStatus] = useState<HealthStatus>('healthy');
  const [logNote, setLogNote] = useState<string>('');

  // Selected single plant if not "all"
  const activePlant = useMemo(() => {
    if (selectedPlantId === 'all') return null;
    return plants.find((p) => p.id === selectedPlantId) || null;
  }, [selectedPlantId, plants]);

  // Build chart dataset
  const chartData = useMemo(() => {
    if (plants.length === 0) return [];

    if (activePlant) {
      const history = getPlantHistoryWithFallback(activePlant);
      return history.map((entry) => ({
        date: entry.dateStr,
        timestamp: entry.timestamp,
        score: entry.score,
        status: entry.status,
        note: entry.note || '',
        plantName: activePlant.name
      }));
    }

    // Aggregated view for "all plants"
    // Collect all timeline date buckets
    const dateMap = new Map<string, { scores: number[]; timestamp: number; notes: string[] }>();

    plants.forEach((plant) => {
      const history = getPlantHistoryWithFallback(plant);
      history.forEach((entry) => {
        const key = entry.dateStr;
        const existing = dateMap.get(key) || { scores: [], timestamp: entry.timestamp, notes: [] };
        existing.scores.push(entry.score);
        if (entry.note) existing.notes.push(`${plant.name}: ${entry.note}`);
        existing.timestamp = Math.max(existing.timestamp, entry.timestamp);
        dateMap.set(key, existing);
      });
    });

    // Sort by timestamp
    const sortedEntries = Array.from(dateMap.entries()).sort(
      (a, b) => a[1].timestamp - b[1].timestamp
    );

    return sortedEntries.map(([date, data]) => {
      const avg = Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length);
      let derivedStatus: HealthStatus = 'healthy';
      if (avg < 50) derivedStatus = 'sick';
      else if (avg < 75) derivedStatus = 'warning';

      return {
        date,
        timestamp: data.timestamp,
        score: avg,
        status: derivedStatus,
        note: data.notes.slice(0, 2).join(' • '),
        plantName: 'Média do Jardim'
      };
    });
  }, [plants, activePlant]);

  // Calculate current score & trend
  const currentAverageScore = useMemo(() => {
    if (chartData.length === 0) return 0;
    return chartData[chartData.length - 1].score;
  }, [chartData]);

  const scoreTrend = useMemo(() => {
    if (chartData.length < 2) return 0;
    const first = chartData[0].score;
    const last = chartData[chartData.length - 1].score;
    return last - first;
  }, [chartData]);

  // Handle adding a new evaluation point
  const handleSaveHealthLog = (e: React.FormEvent) => {
    e.preventDefault();
    const targetPlant = plants.find((p) => p.id === logPlantId);
    if (!targetPlant) return;

    const currentHistory = getPlantHistoryWithFallback(targetPlant);
    const now = Date.now();
    const dateStr = new Date(now).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
    const score = getScoreForStatus(logStatus);

    const newEntry: HealthLogEntry = {
      id: `log-${now}`,
      timestamp: now,
      dateStr: dateStr === chartData[chartData.length - 1]?.date ? 'Hoje' : dateStr,
      score,
      status: logStatus,
      note: logNote.trim() || undefined
    };

    const updatedHistory = [...currentHistory, newEntry];
    const updatedPlant: GardenPlant = {
      ...targetPlant,
      healthStatus: logStatus,
      healthHistory: updatedHistory
    };

    onUpdatePlant(updatedPlant);
    setIsLogModalOpen(false);
    setLogNote('');
  };

  if (plants.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-xs space-y-5">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <Activity className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-stone-900">
              Evolução da Saúde das Plantas
            </h2>
          </div>
          <p className="text-xs text-stone-500">
            Acompanhe a recuperação e o histórico fitossanitário ao longo dos dias
          </p>
        </div>

        {/* Action Controls: Plant Filter & Quick Log */}
        <div className="flex items-center space-x-2">
          <div className="relative">
            <select
              id="select-chart-plant"
              value={selectedPlantId}
              onChange={(e) => setSelectedPlantId(e.target.value)}
              className="appearance-none bg-stone-50 hover:bg-stone-100 text-stone-800 text-xs font-semibold py-2 pl-3 pr-8 rounded-xl border border-stone-200 shadow-2xs focus:outline-emerald-600 cursor-pointer"
            >
              <option value="all">Todas as Plantas (Média Geral)</option>
              {plants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-stone-500 absolute right-2.5 top-3 pointer-events-none" />
          </div>

          {onOpenEvolution && (
            <button
              onClick={() => {
                const target = activePlant || plants[0];
                if (target) onOpenEvolution(target);
              }}
              className="px-3 py-2 bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer shrink-0"
              title="Comparar fotos do primeiro diagnóstico com a mais recente"
            >
              <Columns2 className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden md:inline">Comparar Fotos</span>
            </button>
          )}

          <button
            id="btn-add-health-log"
            onClick={() => {
              setLogPlantId(activePlant ? activePlant.id : plants[0]?.id || '');
              setIsLogModalOpen(true);
            }}
            className="px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer shrink-0"
            title="Registrar nova checagem de saúde hoje"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">Registrar Evolução</span>
            <span className="sm:hidden">Registrar</span>
          </button>
        </div>
      </div>

      {/* Metric Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <div className="p-3 rounded-xl bg-stone-50 border border-stone-100">
          <span className="text-[11px] font-medium text-stone-500 block">
            Índice Atual de Saúde
          </span>
          <div className="flex items-baseline space-x-1.5 mt-0.5">
            <span className="text-xl font-bold text-stone-900">
              {currentAverageScore}%
            </span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                currentAverageScore >= 75
                  ? 'bg-emerald-100 text-emerald-800'
                  : currentAverageScore >= 50
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {currentAverageScore >= 75 ? 'Saudável' : currentAverageScore >= 50 ? 'Atenção' : 'Doente'}
            </span>
          </div>
        </div>

        <div className="p-3 rounded-xl bg-stone-50 border border-stone-100">
          <span className="text-[11px] font-medium text-stone-500 block">
            Tendência no Período
          </span>
          <div className="flex items-center space-x-1.5 mt-0.5">
            <TrendingUp
              className={`w-4 h-4 ${
                scoreTrend >= 0 ? 'text-emerald-600' : 'text-rose-600 transform rotate-180'
              }`}
            />
            <span
              className={`text-xl font-bold ${
                scoreTrend >= 0 ? 'text-emerald-800' : 'text-rose-800'
              }`}
            >
              {scoreTrend >= 0 ? `+${scoreTrend}%` : `${scoreTrend}%`}
            </span>
            <span className="text-[10px] text-stone-500">
              {scoreTrend > 0 ? 'recuperação' : scoreTrend === 0 ? 'estável' : 'atenção'}
            </span>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-1 p-3 rounded-xl bg-stone-50 border border-stone-100 flex sm:flex-col justify-between items-center sm:items-start">
          <span className="text-[11px] font-medium text-stone-500 block">
            Base de Plantas
          </span>
          <span className="text-sm font-bold text-stone-800 mt-0.5">
            {activePlant ? activePlant.name : `${plants.length} espécies cadastradas`}
          </span>
        </div>
      </div>

      {/* The Recharts Graphic */}
      <div className="w-full h-64 sm:h-72 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 15, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorHealth" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />

            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#78716c' }}
              axisLine={{ stroke: '#e7e5e4' }}
              tickLine={false}
            />

            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              tick={{ fontSize: 10, fill: '#78716c' }}
              axisLine={{ stroke: '#e7e5e4' }}
              tickLine={false}
              tickFormatter={(val) => `${val}%`}
            />

            {/* Visual Guide Thresholds */}
            <ReferenceLine y={75} stroke="#10b981" strokeDasharray="3 3" strokeOpacity={0.5} />
            <ReferenceLine y={50} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity={0.4} />

            <Tooltip
              content={({ active, payload, label }) => {
                if (!active || !payload || !payload.length) return null;
                const data = payload[0].payload;
                return (
                  <div className="bg-stone-900 text-white rounded-xl p-3 shadow-xl text-xs space-y-1.5 border border-stone-800 max-w-xs">
                    <div className="flex items-center justify-between gap-3 border-b border-stone-800 pb-1.5">
                      <span className="font-bold text-emerald-300">
                        {data.plantName}
                      </span>
                      <span className="text-[10px] text-stone-400 font-mono">
                        {label}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-stone-300 font-medium">Saúde:</span>
                      <span className="text-sm font-bold text-white">
                        {data.score}%
                      </span>
                      <span
                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm ${
                          data.score >= 75
                            ? 'bg-emerald-900 text-emerald-200'
                            : data.score >= 50
                            ? 'bg-amber-900 text-amber-200'
                            : 'bg-rose-900 text-rose-200'
                        }`}
                      >
                        {data.score >= 75 ? 'Saudável' : data.score >= 50 ? 'Atenção' : 'Doente'}
                      </span>
                    </div>
                    {data.note && (
                      <p className="text-[11px] text-stone-400 italic pt-0.5">
                        "{data.note}"
                      </p>
                    )}
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="score"
              stroke="#059669"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorHealth)"
              dot={{ r: 4, fill: '#059669', stroke: '#ffffff', strokeWidth: 2 }}
              activeDot={{ r: 6, fill: '#047857', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Chart Legend / Guide */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
        <div className="flex items-center space-x-4">
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" />
            <span>≥ 75%: Saudável</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
            <span>50-74%: Atenção / Recuperando</span>
          </span>
          <span className="flex items-center space-x-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
            <span>&lt; 50%: Tratamento</span>
          </span>
        </div>

        <span className="text-[10px] text-stone-400 italic">
          Atualizado com base nas regas e diagnósticos registrados
        </span>
      </div>

      {/* MODAL: Registrar Evolução de Saúde */}
      {isLogModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-stone-200">
            <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/80 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 rounded-lg bg-emerald-700 text-white">
                  <Activity className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-stone-900 text-sm">
                  Registrar Evolução de Saúde
                </h3>
              </div>
              <button
                onClick={() => setIsLogModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveHealthLog} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Qual planta você avaliou hoje?
                </label>
                <select
                  value={logPlantId}
                  onChange={(e) => setLogPlantId(e.target.value)}
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs font-medium text-stone-900 focus:outline-emerald-600"
                >
                  {plants.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.speciesCommon})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Como está o estado da planta agora?
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setLogStatus('healthy')}
                    className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                      logStatus === 'healthy'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-900 shadow-2xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4 mx-auto mb-1 text-emerald-600" />
                    <span>Saudável (95%)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLogStatus('warning')}
                    className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                      logStatus === 'warning'
                        ? 'border-amber-500 bg-amber-50 text-amber-900 shadow-2xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4 mx-auto mb-1 text-amber-600" />
                    <span>Atenção (65%)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setLogStatus('sick')}
                    className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                      logStatus === 'sick'
                        ? 'border-rose-500 bg-rose-50 text-rose-900 shadow-2xs'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    <XCircle className="w-4 h-4 mx-auto mb-1 text-rose-600" />
                    <span>Doente (30%)</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Observação ou Ação Realizada (opcional)
                </label>
                <input
                  type="text"
                  value={logNote}
                  onChange={(e) => setLogNote(e.target.value)}
                  placeholder="Ex: Folhas novas brotando, solo adubado, poda feita..."
                  className="w-full p-2.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-emerald-600"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsLogModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-stone-600 hover:text-stone-900"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs transition-all"
                >
                  Salvar Avaliação
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
