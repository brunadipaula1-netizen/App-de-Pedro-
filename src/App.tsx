import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { PlantScanner } from './components/PlantScanner';
import { DiagnosisResultView } from './components/DiagnosisResultView';
import { GardenManager } from './components/GardenManager';
import { PhotoGuideModal } from './components/PhotoGuideModal';
import { PlantDiagnosisResult, GardenPlant, UserProfile } from './types';
import { SAMPLE_PLANTS, INITIAL_SAMPLE_PHOTOS } from './data/samplePlants';
import { requestNotificationPermission, playWateringChime, sendPlantNotification } from './utils/notifications';
import { AlertCircle, Leaf, Sparkles, Heart } from 'lucide-react';
import { PlantaSosLogo } from './components/PlantaSosLogo';
import { AppIntroScreen } from './components/AppIntroScreen';
import { PaywallGate } from './components/PaywallGate';
import { TrialBanner } from './components/TrialBanner';
import { SimpleLoginScreen } from './components/SimpleLoginScreen';

const STORAGE_KEY = 'plantcare_ai_garden_v1';
const ACCESS_STATUS_KEY = 'plantcare_ai_access_status_v1';
const TRIAL_START_KEY = 'plantcare_ai_trial_start_v1';
const USER_PROFILE_KEY = 'plantcare_ai_user_profile_v1';
const dayMs = 24 * 60 * 60 * 1000;
const nowTs = Date.now();

const INITIAL_GARDEN_DATA: GardenPlant[] = [
  {
    id: 'garden-monstera',
    name: 'Minha Costela-de-Adão',
    speciesCommon: 'Costela-de-Adão',
    speciesScientific: 'Monstera deliciosa',
    imageUrl: SAMPLE_PLANTS[0].dataUrl,
    initialImageUrl: INITIAL_SAMPLE_PHOTOS['garden-monstera'],
    initialDiagnosisDate: new Date(nowTs - 6 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    latestImageUrl: SAMPLE_PLANTS[0].dataUrl,
    latestPhotoDate: 'Hoje',
    addedAt: nowTs - 6 * dayMs,
    lastWateredAt: nowTs - 4 * dayMs,
    wateringIntervalDays: 4,
    wateringTip: 'Regar a cada 4 dias. Toque a terra com a ponta do dedo para checar umidade antes de molhar.',
    healthStatus: 'healthy',
    reminderEnabled: true,
    fertilizerType: 'NPK 10-10-10 ou Húmus de Minhoca',
    fertilizerFrequency: 'A cada 30 a 45 dias na primavera/verão',
    fertilizerTip: 'Aplicar húmus de minhoca ou NPK 10-10-10 diluído na água da rega a cada mês durante o crescimento ativo.',
    healthHistory: [
      {
        id: 'hist-monstera-1',
        timestamp: nowTs - 6 * dayMs,
        dateStr: new Date(nowTs - 6 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 75,
        status: 'warning',
        note: 'Cadastrada no jardim com pontas secas',
      },
      {
        id: 'hist-monstera-2',
        timestamp: nowTs - 3 * dayMs,
        dateStr: new Date(nowTs - 3 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 85,
        status: 'healthy',
        note: 'Recuperação visível após primeira rega profunda',
      },
      {
        id: 'hist-monstera-3',
        timestamp: nowTs,
        dateStr: 'Hoje',
        score: 95,
        status: 'healthy',
        note: 'Folhas viçosas e nova brotação',
      },
    ],
  },
  {
    id: 'garden-tomato',
    name: 'Tomateiro do Quintal',
    speciesCommon: 'Tomateiro',
    speciesScientific: 'Solanum lycopersicum',
    imageUrl: SAMPLE_PLANTS[1].dataUrl,
    initialImageUrl: INITIAL_SAMPLE_PHOTOS['garden-tomato'],
    initialDiagnosisDate: new Date(nowTs - 4 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
    latestImageUrl: SAMPLE_PLANTS[1].dataUrl,
    latestPhotoDate: 'Hoje',
    addedAt: nowTs - 4 * dayMs,
    lastWateredAt: nowTs - 2 * dayMs,
    wateringIntervalDays: 2,
    wateringTip: 'Solo sempre úmido porém sem encharcar; regue a terra, não as folhas.',
    healthStatus: 'sick',
    diseaseName: 'Pinta-Preta (Alternaria)',
    reminderEnabled: true,
    healthHistory: [
      {
        id: 'hist-tomato-1',
        timestamp: nowTs - 4 * dayMs,
        dateStr: new Date(nowTs - 4 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 50,
        status: 'warning',
        note: 'Folhas inferiores amareladas',
      },
      {
        id: 'hist-tomato-2',
        timestamp: nowTs - 2 * dayMs,
        dateStr: new Date(nowTs - 2 * dayMs).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }),
        score: 30,
        status: 'sick',
        note: 'Detectada Pinta-Preta (Alternaria)',
      },
      {
        id: 'hist-tomato-3',
        timestamp: nowTs,
        dateStr: 'Hoje',
        score: 40,
        status: 'sick',
        note: 'Poda de contenção das folhas afetadas realizada',
      },
    ],
  },
];

export default function App() {
  const [currentFlow, setCurrentFlow] = useState<'intro' | 'paywall' | 'login' | 'app'>('intro');
  const [selectedPlanLabel, setSelectedPlanLabel] = useState<string>('Com 7 Dias Grátis (R$ 0,00 hoje)');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(USER_PROFILE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [accessStatus, setAccessStatus] = useState<'trial' | 'paid' | null>(() => {
    try {
      return (localStorage.getItem(ACCESS_STATUS_KEY) as any) || null;
    } catch {
      return null;
    }
  });
  const [trialStartDate, setTrialStartDate] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(TRIAL_START_KEY);
      return stored ? Number(stored) : Date.now();
    } catch {
      return Date.now();
    }
  });
  const [currentTab, setCurrentTab] = useState<'diagnose' | 'garden'>('diagnose');
  const [activeDiagnosis, setActiveDiagnosis] = useState<PlantDiagnosisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState<boolean>(false);
  const [lastRequest, setLastRequest] = useState<{
    base64: string;
    mime: string;
    sampleId?: string;
    userComment?: string;
    plantName?: string;
  } | null>(null);

  const [gardenPlants, setGardenPlants] = useState<GardenPlant[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Erro ao carregar jardim do localStorage:', e);
    }
    return INITIAL_GARDEN_DATA;
  });

  // Persist garden state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(gardenPlants));
    } catch (e) {
      console.warn('Erro ao salvar jardim:', e);
    }
  }, [gardenPlants]);

  const handleAnalyze = async (
    base64Image: string,
    mimeType: string,
    sampleId?: string,
    userComment?: string,
    plantName?: string
  ) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setLastRequest({ base64: base64Image, mime: mimeType, sampleId, userComment, plantName });
    try {
      const response = await fetch('/api/diagnose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType,
          sampleId,
          userComment,
          plantName,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || errData.details || 'Falha ao processar diagnóstico botânico.');
      }

      const diagnosisData: PlantDiagnosisResult = await response.json();
      setActiveDiagnosis(diagnosisData);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: any) {
      console.error('Erro de análise:', err);
      setAnalysisError(
        err?.message || 'Ocorreu um erro temporário ao analisar a planta. Tente novamente em instantes.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAddToGarden = async (diagnosis: PlantDiagnosisResult) => {
    // Request push notification permission if not yet decided
    if ('Notification' in window && Notification.permission === 'default') {
      await requestNotificationPermission();
    }

    const initialScore =
      diagnosis.healthStatus === 'healthy' ? 95 : diagnosis.healthStatus === 'warning' ? 65 : 30;

    const newPlant: GardenPlant = {
      id: 'plant-' + Date.now(),
      name: diagnosis.species.commonName,
      speciesCommon: diagnosis.species.commonName,
      speciesScientific: diagnosis.species.scientificName,
      imageUrl: diagnosis.imageUrl,
      initialImageUrl: diagnosis.imageUrl,
      initialDiagnosisDate: 'Hoje',
      latestImageUrl: diagnosis.imageUrl,
      latestPhotoDate: 'Hoje',
      addedAt: Date.now(),
      lastWateredAt: Date.now(),
      wateringIntervalDays: diagnosis.quickCareTips.watering.daysInterval || 4,
      wateringTip: diagnosis.quickCareTips.watering.tip,
      healthStatus: diagnosis.healthStatus,
      diseaseName: diagnosis.diagnosis.diseaseName,
      estimatedAge: diagnosis.estimatedAge,
      reminderEnabled: true,
      fertilizerType: diagnosis.quickCareTips.fertilizer,
      fertilizerTip: 'Adubar de acordo com a recomendação diagnóstica.',
      healthHistory: [
        {
          id: `hist-${Date.now()}`,
          timestamp: Date.now(),
          dateStr: 'Hoje',
          score: initialScore,
          status: diagnosis.healthStatus,
          note: diagnosis.diagnosis.diseaseName
            ? `Diagnóstico: ${diagnosis.diagnosis.diseaseName}`
            : diagnosis.healthStatus === 'healthy'
            ? 'Planta saudável adicionada ao jardim'
            : 'Avaliação inicial realizada',
        },
      ],
    };

    setGardenPlants((prev) => [newPlant, ...prev]);
    playWateringChime();

    // Trigger confirmation notification if allowed
    if ('Notification' in window && Notification.permission === 'granted') {
      sendPlantNotification(
        `Planta Adicionada ao Meu Jardim SOS! 🌿`,
        `${newPlant.name} cadastrada com lembrete de rega a cada ${newPlant.wateringIntervalDays} dias.`
      );
    }
  };

  const handleUpdatePlant = (updatedPlant: GardenPlant) => {
    setGardenPlants((prev) =>
      prev.map((plant) => (plant.id === updatedPlant.id ? updatedPlant : plant))
    );
  };

  const handleRemovePlant = (plantId: string) => {
    setGardenPlants((prev) => prev.filter((p) => p.id !== plantId));
  };

  const isCurrentDiagnosisInGarden = activeDiagnosis
    ? gardenPlants.some(
        (p) =>
          p.speciesScientific === activeDiagnosis.species.scientificName ||
          p.imageUrl === activeDiagnosis.imageUrl
      )
    : false;

  const handleResetDiagnosis = () => {
    setActiveDiagnosis(null);
    setCurrentTab('diagnose');
    setAnalysisError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const daysElapsed = Math.floor((Date.now() - trialStartDate) / dayMs);
  const daysRemaining = Math.max(0, 7 - daysElapsed);
  const isTrialExpired = accessStatus === 'trial' && daysRemaining <= 0;

  const handlePlanSelection = (method: string) => {
    setSelectedPlanLabel(method);
    if (method.includes('Grátis') || method.includes('Trial') || method.includes('7 Dias')) {
      setAccessStatus('trial');
      const now = Date.now();
      setTrialStartDate(now);
      try {
        localStorage.setItem(ACCESS_STATUS_KEY, 'trial');
        localStorage.setItem(TRIAL_START_KEY, String(now));
      } catch {}
    } else {
      setAccessStatus('paid');
      try {
        localStorage.setItem(ACCESS_STATUS_KEY, 'paid');
      } catch {}
    }
    // Proceed to simple and short login page
    setCurrentFlow('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Step 1: Everything the app does (AppIntroScreen)
  if (currentFlow === 'intro') {
    return (
      <AppIntroScreen
        onEnterApp={() => {
          setCurrentFlow('paywall');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  // Step 2: Paywall gate (R$ 14,99 com opção com e sem 7 dias grátis)
  if (currentFlow === 'paywall' || (currentFlow === 'app' && isTrialExpired)) {
    return (
      <PaywallGate
        onUnlock={handlePlanSelection}
        onBackToIntro={() => {
          setCurrentFlow('intro');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        initialPlan="trial"
      />
    );
  }

  // Step 3: Simple & short login page
  if (currentFlow === 'login') {
    return (
      <SimpleLoginScreen
        planLabel={selectedPlanLabel}
        onLoginSuccess={(profile) => {
          setCurrentUser(profile);
          try {
            localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
          } catch {}
          setCurrentFlow('app');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onBackToPlans={() => {
          setCurrentFlow('paywall');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F5EE] text-[#1F4D3A]">
      {/* Trial Countdown Banner if on free trial */}
      {accessStatus === 'trial' && (
        <TrialBanner
          daysRemaining={daysRemaining}
          onPayNow={() => {
            setCurrentFlow('paywall');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onSimulateExpire={() => {
            setTrialStartDate(Date.now() - 8 * dayMs);
            setCurrentFlow('paywall');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

      {/* Navigation Header */}
      <Navbar
        currentTab={currentTab}
        onSelectTab={(tab) => {
          setCurrentTab(tab);
          setAnalysisError(null);
        }}
        gardenCount={gardenPlants.length}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenIntro={() => {
          setCurrentFlow('intro');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenPlan={() => {
          setCurrentFlow('paywall');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLogin={() => {
          setCurrentFlow('login');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        userName={currentUser?.name}
        planStatus={accessStatus}
        hasActiveDiagnosis={Boolean(activeDiagnosis)}
        onResetDiagnosis={handleResetDiagnosis}
      />

      {/* Main App Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {analysisError && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start space-x-3 text-sm animate-fadeIn shadow-xs">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Erro ao processar diagnóstico</p>
              <p className="text-xs text-rose-700 mt-0.5">{analysisError}</p>
            </div>
            <div className="flex items-center space-x-3">
              {lastRequest && (
                <button
                  onClick={() =>
                    handleAnalyze(
                      lastRequest.base64,
                      lastRequest.mime,
                      lastRequest.sampleId,
                      lastRequest.userComment,
                      lastRequest.plantName
                    )
                  }
                  className="text-xs font-semibold px-3 py-1.5 bg-[#C45A3C] text-white rounded-xl hover:bg-[#B04C30] transition-colors cursor-pointer"
                >
                  Tentar Novamente
                </button>
              )}
              <button
                onClick={() => setAnalysisError(null)}
                className="text-xs font-semibold text-rose-700 hover:text-rose-900 underline cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        )}

        {currentTab === 'diagnose' ? (
          <div>
            {activeDiagnosis ? (
              <DiagnosisResultView
                diagnosis={activeDiagnosis}
                onAddToGarden={handleAddToGarden}
                onReset={handleResetDiagnosis}
                isAlreadyInGarden={isCurrentDiagnosisInGarden}
                onRetryAnalysis={
                  lastRequest
                    ? () =>
                        handleAnalyze(
                          lastRequest.base64,
                          lastRequest.mime,
                          lastRequest.sampleId,
                          lastRequest.userComment,
                          lastRequest.plantName
                        )
                    : undefined
                }
              />
            ) : (
              <div className="space-y-6">
                {/* Brand Header */}
                <div className="text-center max-w-2xl mx-auto space-y-3 pt-2">
                  <div className="flex justify-center pb-1">
                    <PlantaSosLogo size={64} variant="vertical" showTagline={true} tagline="PLANTAS BEM, DIAS MELHORES" />
                  </div>
                  
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-[#1F4D3A] tracking-tight">
                    Mais vida para o seu verde.
                  </h1>
                  <p className="text-sm sm:text-base text-[#1F4D3A]/85 leading-relaxed max-w-xl mx-auto">
                    Tire uma foto ou descreva os sintomas da sua companheira verde. Vamos acolher e descobrir juntos como devolver o viço, a saúde e a beleza das folhas!
                  </p>
                </div>

                {/* Scanner Interface */}
                <PlantScanner
                  onAnalyze={handleAnalyze}
                  isLoading={isAnalyzing}
                  onOpenGuide={() => setIsGuideOpen(true)}
                />
              </div>
            )}
          </div>
        ) : (
          <GardenManager
            plants={gardenPlants}
            onUpdatePlant={handleUpdatePlant}
            onRemovePlant={handleRemovePlant}
            onNavigateToScanner={() => {
              setActiveDiagnosis(null);
              setCurrentTab('diagnose');
            }}
          />
        )}
      </main>

      {/* Interactive Photo Guide Modal */}
      <PhotoGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      {/* Footer */}
      <footer className="bg-[#F8F5EE] border-t border-[#E8DFC9] py-8 text-center text-xs text-[#1F4D3A]/70 mt-12">
        <div className="max-w-4xl mx-auto px-4 space-y-3">
          <div className="flex items-center justify-center">
            <PlantaSosLogo size={28} showTagline={false} />
          </div>
          <p className="flex items-center justify-center space-x-1.5 font-medium text-[#1F4D3A]">
            <span className="font-serif font-bold">Planta SOS</span>
            <span>•</span>
            <span>Plantas bem, dias melhores</span>
          </p>
          <p className="text-[11px] text-[#6B8F6B]">
            Orientação e acolhimento para o cultivo doméstico, embasado em práticas botânicas sustentáveis.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setCurrentFlow('intro');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center space-x-1 text-xs text-[#1F4D3A] hover:text-[#C45A3C] font-semibold underline underline-offset-4 cursor-pointer transition-colors"
            >
              <span>✨ Ver tudo o que o Planta SOS faz (Apresentação completa)</span>
            </button>
            <span className="text-[#E8DFC9]">•</span>
            <button
              onClick={() => {
                setCurrentFlow('paywall');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center space-x-1 text-xs text-[#1F4D3A] hover:text-[#C45A3C] font-semibold underline underline-offset-4 cursor-pointer transition-colors"
            >
              <span>💳 Plano & Pagamento (R$ 14,99 • 7 Dias Grátis)</span>
            </button>
            <span className="text-[#E8DFC9]">•</span>
            <button
              onClick={() => {
                setCurrentFlow('login');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center space-x-1 text-xs text-[#1F4D3A] hover:text-[#C45A3C] font-semibold underline underline-offset-4 cursor-pointer transition-colors"
            >
              <span>👤 Entrar na Conta</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
