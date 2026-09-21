import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  BellRing, 
  Droplet, 
  Check, 
  Trash2, 
  Clock, 
  Plus, 
  Calendar, 
  Sparkles, 
  Volume2, 
  AlertCircle, 
  CheckCircle2,
  CalendarCheck,
  Flower2,
  Sun,
  Leaf,
  ThermometerSnowflake,
  ArrowRight,
  Info,
  Sprout,
  ShoppingCart,
  Columns2
} from 'lucide-react';
import { GardenPlant, ShoppingItem, HealthLogEntry } from '../types';
import { requestNotificationPermission, sendPlantNotification, playWateringChime } from '../utils/notifications';
import { 
  SeasonKey, 
  getCurrentSeason, 
  getSeasonalCareForPlant, 
  SEASONS 
} from '../utils/seasonalCare';
import { getFertilizerAdviceForPlant } from '../utils/fertilizerTips';
import { SeasonalCareBanner } from './SeasonalCareBanner';
import { GardenHealthChart } from './GardenHealthChart';
import { GardenShoppingListModal } from './GardenShoppingListModal';
import { PlantEvolutionModal } from './PlantEvolutionModal';
import { useLanguage } from '../utils/languageContext';

interface GardenManagerProps {
  plants: GardenPlant[];
  onUpdatePlant: (updatedPlant: GardenPlant) => void;
  onRemovePlant: (plantId: string) => void;
  onNavigateToScanner: () => void;
}

const SHOPPING_STORAGE_KEY = 'plantcare_ai_shopping_list_v1';

export const GardenManager: React.FC<GardenManagerProps> = ({
  plants,
  onUpdatePlant,
  onRemovePlant,
  onNavigateToScanner,
}) => {
  const { t } = useLanguage();
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [justWateredId, setJustWateredId] = useState<string | null>(null);

  // Shopping list state
  const [shoppingItems, setShoppingItems] = useState<ShoppingItem[]>(() => {
    try {
      const saved = localStorage.getItem(SHOPPING_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error('Error loading shopping list from localStorage', e);
    }
    // Default initial shopping item if none exists
    return [
      {
        id: 'shop-init-1',
        name: 'Húmus de Minhoca / NPK 10-10-10',
        plantOrigin: 'Para Costela-de-Adão',
        category: 'fertilizer',
        completed: false,
        notes: 'Adubação mensal para favorecer folhagens grandes e vigorosas.',
        createdAt: Date.now() - 3600000,
      }
    ];
  });
  const [isShoppingListOpen, setIsShoppingListOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [evolutionPlant, setEvolutionPlant] = useState<GardenPlant | null>(null);

  const handleUpdatePlantLatestPhoto = (plantId: string, newPhotoDataUrl: string, note?: string) => {
    const targetPlant = plants.find((p) => p.id === plantId);
    if (!targetPlant) return;

    const now = Date.now();
    const dateStr = 'Hoje';
    const newHistoryEntry: HealthLogEntry = {
      id: `hist-${now}`,
      timestamp: now,
      dateStr,
      score: targetPlant.healthStatus === 'healthy' ? 95 : targetPlant.healthStatus === 'warning' ? 70 : 45,
      status: targetPlant.healthStatus,
      note: note || 'Nova foto recente registrada pelo tutor',
    };

    const updated: GardenPlant = {
      ...targetPlant,
      imageUrl: newPhotoDataUrl,
      latestImageUrl: newPhotoDataUrl,
      latestPhotoDate: dateStr,
      healthHistory: [...(targetPlant.healthHistory || []), newHistoryEntry],
    };

    onUpdatePlant(updated);
    setEvolutionPlant(updated);
    playWateringChime();
  };

  useEffect(() => {
    try {
      localStorage.setItem(SHOPPING_STORAGE_KEY, JSON.stringify(shoppingItems));
    } catch (e) {
      console.error('Error saving shopping list to localStorage', e);
    }
  }, [shoppingItems]);

  const handleAddFertilizerToShoppingList = (
    plant: GardenPlant,
    advice: ReturnType<typeof getFertilizerAdviceForPlant>
  ) => {
    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name: advice.fertilizerType,
      plantOrigin: `Para ${plant.name}`,
      category: 'fertilizer',
      completed: false,
      notes: `Frequência: ${advice.frequency}.${advice.organicAlternative ? ` Alternativa orgânica: ${advice.organicAlternative}.` : ''}`,
      createdAt: Date.now(),
    };

    setShoppingItems((prev) => [newItem, ...prev]);
    setRecentlyAddedId(plant.id);
    playWateringChime();

    setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === plant.id ? null : curr));
    }, 2500);
  };

  const handleToggleShoppingItem = (id: string) => {
    setShoppingItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  };

  const handleRemoveShoppingItem = (id: string) => {
    setShoppingItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddCustomShoppingItem = (
    name: string,
    plantOrigin?: string,
    category?: ShoppingItem['category'],
    notes?: string
  ) => {
    const newItem: ShoppingItem = {
      id: `shop-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      name,
      plantOrigin,
      category: category || 'other',
      completed: false,
      notes,
      createdAt: Date.now(),
    };
    setShoppingItems((prev) => [newItem, ...prev]);
  };

  const handleClearCompletedShoppingItems = () => {
    setShoppingItems((prev) => prev.filter((item) => !item.completed));
  };

  // Seasonal state
  const realCurrentSeason = getCurrentSeason();
  const [selectedSeason, setSelectedSeason] = useState<SeasonKey>(realCurrentSeason);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const handleRequestPermission = async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      sendPlantNotification(
        'Lembretes de Rega Ativados! 🌱',
        'Seu navegador agora vai te avisar quando suas plantinhas precisarem de água.'
      );
      playWateringChime();
    }
  };

  const handleTestNotification = () => {
    if (notificationPermission !== 'granted') {
      handleRequestPermission();
      return;
    }

    sendPlantNotification(
      'Hora de Regar sua Costela-de-Adão! 💧',
      'Hoje é dia de verificar o solo e dar aquele gole d\'água carinhoso para a sua planta.'
    );
    playWateringChime();
  };

  const handleWaterPlant = (plant: GardenPlant) => {
    playWateringChime();
    const updated = {
      ...plant,
      lastWateredAt: Date.now(),
    };
    onUpdatePlant(updated);
    setJustWateredId(plant.id);
    setTimeout(() => {
      setJustWateredId(null);
    }, 2500);

    // If notifications are active, inform user of the next date
    if (notificationPermission === 'granted') {
      const nextDate = new Date(Date.now() + plant.wateringIntervalDays * 24 * 60 * 60 * 1000);
      sendPlantNotification(
        `Rega Confirmada: ${plant.name}! 🌿`,
        `Tudo certo! O próximo lembrete será em ${plant.wateringIntervalDays} dias (${nextDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}).`
      );
    }
  };

  const handleApplyAllSeasonalIntervals = () => {
    plants.forEach((plant) => {
      const advice = getSeasonalCareForPlant(plant, selectedSeason);
      if (advice.recommendedWaterInterval !== plant.wateringIntervalDays) {
        onUpdatePlant({
          ...plant,
          wateringIntervalDays: advice.recommendedWaterInterval,
        });
      }
    });
    playWateringChime();

    if (notificationPermission === 'granted') {
      sendPlantNotification(
        `Intervalos Sazonais Sincronizados! 🌿`,
        `O calendário de regas do seu jardim foi ajustado para o clima de ${SEASONS[selectedSeason].name}.`
      );
    }
  };

  const handleApplySinglePlantInterval = (plant: GardenPlant, newInterval: number) => {
    onUpdatePlant({
      ...plant,
      wateringIntervalDays: newInterval,
    });
    playWateringChime();
  };

  const calculateWateringStatus = (plant: GardenPlant) => {
    const intervalMs = plant.wateringIntervalDays * 24 * 60 * 60 * 1000;
    const nextWateringTime = plant.lastWateredAt + intervalMs;
    const now = Date.now();
    const diffMs = nextWateringTime - now;
    const diffDays = Math.round(diffMs / (24 * 60 * 60 * 1000));

    if (diffMs <= 0) {
      return {
        label: 'Regar Hoje!',
        urgency: 'high',
        textClass: 'text-amber-700 bg-amber-100 border-amber-300',
        nextDateStr: 'Hoje',
      };
    } else if (diffDays === 1) {
      return {
        label: 'Regar Amanhã',
        urgency: 'medium',
        textClass: 'text-emerald-800 bg-emerald-100 border-emerald-300',
        nextDateStr: 'Amanhã',
      };
    } else {
      const dateStr = new Date(nextWateringTime).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
      });
      return {
        label: `Em ${diffDays} dias (${dateStr})`,
        urgency: 'low',
        textClass: 'text-stone-700 bg-stone-100 border-stone-200',
        nextDateStr: dateStr,
      };
    }
  };

  const getSeasonIconSmall = (key: SeasonKey) => {
    switch (key) {
      case 'spring':
        return <Flower2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'summer':
        return <Sun className="w-3.5 h-3.5 text-amber-600" />;
      case 'autumn':
        return <Leaf className="w-3.5 h-3.5 text-orange-600" />;
      case 'winter':
        return <ThermometerSnowflake className="w-3.5 h-3.5 text-sky-600" />;
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Header with Title and Add Button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-serif text-stone-900 flex items-center space-x-2">
            <span>{t.gardenTitle}</span>
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            Controle de rega personalizado e orientações sazonais para cada estação do ano
          </p>
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setIsShoppingListOpen(true)}
            className="px-3.5 py-2.5 bg-amber-50 hover:bg-amber-100/90 text-amber-950 border border-amber-300/80 rounded-xl text-xs font-semibold shadow-2xs flex items-center space-x-2 transition-all cursor-pointer"
            title="Abrir Lista de Compras do Jardim"
          >
            <ShoppingCart className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Lista de Compras</span>
            {shoppingItems.filter((i) => !i.completed).length > 0 && (
              <span className="bg-amber-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none">
                {shoppingItems.filter((i) => !i.completed).length}
              </span>
            )}
          </button>

          <button
            onClick={onNavigateToScanner}
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold shadow-xs flex items-center space-x-2 transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>{t.gardenAddPlant}</span>
          </button>
        </div>
      </div>

      {/* Seasonal Intelligence Banner */}
      <SeasonalCareBanner
        currentSeason={realCurrentSeason}
        selectedSeason={selectedSeason}
        onSelectSeason={setSelectedSeason}
        onApplyAllRecommendations={plants.length > 0 ? handleApplyAllSeasonalIntervals : undefined}
        hasPlants={plants.length > 0}
      />

      {/* Recharts Health Evolution Chart */}
      {plants.length > 0 && (
        <GardenHealthChart
          plants={plants}
          onUpdatePlant={onUpdatePlant}
          onOpenEvolution={setEvolutionPlant}
        />
      )}

      {/* Push Notifications Configuration Banner */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-stone-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start space-x-3.5">
          <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="font-bold text-stone-900 text-sm">
                Lembretes no Navegador / Notificações
              </h3>
              {notificationPermission === 'granted' ? (
                <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 mr-1" />
                  Notificações Ativas
                </span>
              ) : (
                <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                  <AlertCircle className="w-3 h-3 mr-1" />
                  Pendente
                </span>
              )}
            </div>
            <p className="text-xs text-stone-600 mt-1 max-w-xl leading-relaxed">
              Receba um alerta na tela no dia em que cada espécie precisar de água, calculado pelo intervalo botânico ideal e ajustado para o clima.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 w-full md:w-auto">
          {notificationPermission !== 'granted' ? (
            <button
              onClick={handleRequestPermission}
              className="w-full md:w-auto px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center justify-center space-x-1.5"
            >
              <Bell className="w-4 h-4" />
              <span>Ativar Notificações</span>
            </button>
          ) : (
            <button
              onClick={handleTestNotification}
              className="w-full md:w-auto px-4 py-2 border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold rounded-xl transition-all flex items-center justify-center space-x-1.5"
            >
              <Volume2 className="w-4 h-4 text-emerald-600" />
              <span>Testar Alerta & Som</span>
            </button>
          )}
        </div>
      </div>

      {/* Plants Grid */}
      {plants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center space-y-4">
          <div className="p-4 rounded-full bg-emerald-50 text-emerald-700 w-16 h-16 mx-auto flex items-center justify-center">
            <Droplet className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-stone-900">
              {t.gardenEmptyTitle}
            </h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto">
              {t.gardenEmptyDesc}
            </p>
          </div>
          <button
            onClick={onNavigateToScanner}
            className="px-6 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            {t.gardenEmptyButton}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {plants.map((plant) => {
            const status = calculateWateringStatus(plant);
            const isJustWatered = justWateredId === plant.id;
            const seasonalAdvice = getSeasonalCareForPlant(plant, selectedSeason);
            const isIntervalSynced = plant.wateringIntervalDays === seasonalAdvice.recommendedWaterInterval;
            const fertilizerAdvice = getFertilizerAdviceForPlant(plant);

            return (
              <div
                key={plant.id}
                className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  {/* Plant Image Header */}
                  <div className="relative h-44 bg-stone-900 overflow-hidden">
                    <img
                      src={plant.imageUrl}
                      alt={plant.name}
                      className="w-full h-full object-cover"
                    />

                    {/* Quick Evolution button on photo */}
                    <div className="absolute top-2.5 left-2.5">
                      <button
                        type="button"
                        onClick={() => setEvolutionPlant(plant)}
                        className="px-2.5 py-1 bg-stone-900/80 hover:bg-emerald-800 text-white rounded-lg backdrop-blur-xs text-[10px] font-semibold flex items-center space-x-1 shadow-xs transition-colors cursor-pointer border border-white/15"
                        title="Visualizar comparativo de evolução"
                      >
                        <Columns2 className="w-3 h-3 text-emerald-400" />
                        <span>Evolução</span>
                      </button>
                    </div>

                    <div className="absolute top-2.5 right-2.5">
                      <button
                        onClick={() => onRemovePlant(plant.id)}
                        className="p-1.5 bg-stone-900/70 hover:bg-rose-700 text-white rounded-full backdrop-blur-xs transition-colors"
                        title="Remover planta"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="absolute bottom-2.5 left-2.5">
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shadow-xs ${status.textClass}`}>
                        {status.label}
                      </span>
                    </div>
                  </div>

                  {/* Plant Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-bold text-stone-900 text-sm truncate">
                        {plant.name}
                      </h3>
                      <p className="text-[11px] text-stone-500 italic truncate">
                        {plant.speciesScientific}
                      </p>
                    </div>

                    {/* Care frequency and rule */}
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-100 text-xs space-y-1.5">
                      <div className="flex items-center justify-between text-stone-700">
                        <span className="flex items-center text-[11px] text-stone-500 font-medium">
                          <Droplet className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                          Intervalo Atual
                        </span>
                        <span className="font-bold text-stone-900 text-xs">
                          A cada {plant.wateringIntervalDays} dias
                        </span>
                      </div>

                      {plant.wateringTip && (
                        <p className="text-[11px] text-stone-600 line-clamp-2 leading-relaxed pt-1 border-t border-stone-200/50">
                          {plant.wateringTip}
                        </p>
                      )}
                    </div>

                    {/* Plant-Specific Seasonal Care Card */}
                    <div className="p-3 rounded-xl bg-stone-50/90 border border-stone-200/80 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center font-bold text-stone-900 text-[11px]">
                          {getSeasonIconSmall(selectedSeason)}
                          <span className="ml-1.5">No(a) {seasonalAdvice.seasonName}</span>
                        </span>
                        <span className="text-[10px] font-semibold text-stone-600 bg-white px-1.5 py-0.5 rounded-sm border border-stone-200">
                          {seasonalAdvice.headline}
                        </span>
                      </div>

                      <p className="text-[11px] text-stone-600 leading-relaxed">
                        {seasonalAdvice.specificTip}
                      </p>

                      {seasonalAdvice.alert && (
                        <p className="text-[10px] text-amber-800 bg-amber-50 p-1.5 rounded-md border border-amber-200 font-medium leading-tight">
                          {seasonalAdvice.alert}
                        </p>
                      )}

                      {/* Interval comparison and 1-click update */}
                      <div className="pt-2 border-t border-stone-200/60 flex items-center justify-between text-[11px]">
                        <span className="text-stone-600">
                          Sugerido: <strong>a cada {seasonalAdvice.recommendedWaterInterval}d</strong>
                        </span>

                        {!isIntervalSynced ? (
                          <button
                            onClick={() => handleApplySinglePlantInterval(plant, seasonalAdvice.recommendedWaterInterval)}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-800 hover:bg-stone-900 text-white transition-colors flex items-center space-x-1 shadow-2xs"
                            title={`Mudar intervalo para ${seasonalAdvice.recommendedWaterInterval} dias`}
                          >
                            <span>Adotar {seasonalAdvice.recommendedWaterInterval}d</span>
                            <ArrowRight className="w-2.5 h-2.5" />
                          </button>
                        ) : (
                          <span className="text-[10px] text-emerald-700 font-bold flex items-center bg-emerald-50 px-1.5 py-0.5 rounded-sm border border-emerald-200">
                            <Check className="w-3 h-3 mr-0.5" /> Ideal p/ Estação
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Dicas de Adubação Específicas */}
                    <div className="p-3 rounded-xl bg-amber-50/40 border border-amber-200/70 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="flex items-center font-bold text-stone-900 text-[11px]">
                          <Sprout className="w-3.5 h-3.5 text-amber-700 mr-1.5" />
                          <span>Dicas de Adubação</span>
                        </span>
                        <span className="text-[10px] font-semibold text-amber-800 bg-white px-2 py-0.5 rounded-full border border-amber-200 shadow-2xs">
                          {fertilizerAdvice.categoryBadge}
                        </span>
                      </div>

                      <div className="space-y-1.5 pt-0.5">
                        <div className="bg-white/90 p-2 rounded-lg border border-amber-100 shadow-2xs">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 block">
                            Tipo de Adubo Ideal
                          </span>
                          <p className="text-xs font-bold text-stone-900 mt-0.5 leading-snug">
                            {fertilizerAdvice.fertilizerType}
                          </p>
                        </div>

                        <div className="flex items-start space-x-1.5 text-stone-700 px-0.5 pt-0.5">
                          <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                          <div className="text-[11px] leading-tight">
                            <span className="font-semibold text-stone-900">Frequência: </span>
                            <span className="text-stone-700 font-medium">{fertilizerAdvice.frequency}</span>
                          </div>
                        </div>

                        <p className="text-[11px] text-stone-600 leading-relaxed px-0.5">
                          <span className="font-semibold text-stone-800">Aplicação: </span>
                          {fertilizerAdvice.applicationTip}
                        </p>

                        {fertilizerAdvice.organicAlternative && (
                          <div className="text-[10px] text-stone-700 bg-white/80 p-2 rounded-lg border border-amber-200/50 leading-relaxed">
                            <span className="font-bold text-emerald-800">🌱 Alternativa Orgânica: </span>
                            <span>{fertilizerAdvice.organicAlternative}</span>
                          </div>
                        )}

                        {/* Botão Adicionar à Lista de Compras */}
                        <div className="pt-2 border-t border-amber-200/70">
                          <button
                            type="button"
                            onClick={() => handleAddFertilizerToShoppingList(plant, fertilizerAdvice)}
                            className={`w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 transition-all shadow-2xs cursor-pointer ${
                              recentlyAddedId === plant.id
                                ? 'bg-emerald-700 text-white'
                                : 'bg-amber-800 hover:bg-amber-900 text-white'
                            }`}
                          >
                            {recentlyAddedId === plant.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                                <span>Adicionado à Lista de Compras! ✓</span>
                              </>
                            ) : (
                              <>
                                <ShoppingCart className="w-3.5 h-3.5 text-amber-200" />
                                <span>Adicionar à Lista de Compras</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="p-4 pt-0 space-y-2">
                  <button
                    type="button"
                    onClick={() => setEvolutionPlant(plant)}
                    className="w-full py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 border border-stone-200 hover:border-emerald-500 bg-stone-50/80 hover:bg-emerald-50/60 text-stone-800 hover:text-emerald-900 shadow-2xs transition-all cursor-pointer"
                  >
                    <Columns2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Visualizar Evolução</span>
                  </button>

                  <button
                    onClick={() => handleWaterPlant(plant)}
                    disabled={isJustWatered}
                    className={`w-full py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center space-x-1.5 shadow-xs transition-all ${
                      isJustWatered
                        ? 'bg-emerald-600 text-white'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {isJustWatered ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>Regada com Sucesso! 💧</span>
                      </>
                    ) : (
                      <>
                        <Droplet className="w-4 h-4 text-emerald-600" />
                        <span>Regar Agora</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Shopping List Modal */}
      <GardenShoppingListModal
        isOpen={isShoppingListOpen}
        onClose={() => setIsShoppingListOpen(false)}
        items={shoppingItems}
        onToggleItem={handleToggleShoppingItem}
        onRemoveItem={handleRemoveShoppingItem}
        onAddItem={handleAddCustomShoppingItem}
        onClearCompleted={handleClearCompletedShoppingItems}
      />

      {/* Plant Evolution Comparative Modal */}
      <PlantEvolutionModal
        isOpen={!!evolutionPlant}
        plant={evolutionPlant}
        onClose={() => setEvolutionPlant(null)}
        onUpdatePlantLatestPhoto={handleUpdatePlantLatestPhoto}
      />
    </div>
  );
};
