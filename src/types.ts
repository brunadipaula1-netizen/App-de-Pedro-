export type HealthStatus = 'healthy' | 'sick' | 'warning';

export interface PlantDiagnosisResult {
  id: string;
  timestamp: number;
  imageUrl: string;
  species: {
    commonName: string;
    scientificName: string;
    family: string;
    description: string;
  };
  healthStatus: HealthStatus;
  estimatedAge: string;
  growthStage: string;
  diagnosis: {
    isHealthy: boolean;
    diseaseName: string;
    severity: 'nenhuma' | 'baixa' | 'moderada' | 'alta';
    explanation: string;
    causes: string[];
  };
  // Specific fungal detection & treatment details
  fungalAnalysis?: {
    isFungusDetected: boolean;
    fungusCommonName?: string;
    fungusScientificName?: string;
    fungusType?: 'oídio' | 'míldio' | 'ferrugem' | 'antracnose' | 'pinta_preta' | 'podridao_radicular' | 'fumagina' | 'botrytis' | 'outro' | 'nenhum';
    fungalSymptomsIdentified?: string[];
    riskToOtherPlants?: 'baixo' | 'moderado' | 'alto' | 'nenhum';
    naturalTreatments: {
      recipeName: string;
      ingredients: string;
      preparationAndApplication: string;
      frequency: string;
    }[];
    culturalControlTips: string[];
  };
  recoveryPlan: {
    immediateAction: string;
    whatItNeeds: string;
    treatmentSteps: string[];
    thingsToAvoid: string[];
  };
  quickCareTips: {
    watering: {
      frequency: string;
      daysInterval: number;
      tip: string;
    };
    sunlight: {
      level: string;
      tip: string;
    };
    soil: string;
    fertilizer: string;
  };
  scientificSources: {
    institution: string;
    referenceNote: string;
  }[];
  funFact: string;
  temporaryHighDemandNotice?: string;
  userComment?: string;
  responseToUserComment?: string;
}

export interface HealthLogEntry {
  id: string;
  timestamp: number;
  dateStr: string;
  score: number; // 0 to 100 percentage
  status: HealthStatus;
  note?: string;
}

export interface GardenPlant {
  id: string;
  name: string;
  speciesCommon: string;
  speciesScientific: string;
  imageUrl: string;
  initialImageUrl?: string;
  initialDiagnosisDate?: string;
  latestImageUrl?: string;
  latestPhotoDate?: string;
  addedAt: number;
  lastWateredAt: number;
  wateringIntervalDays: number;
  wateringTip: string;
  healthStatus: HealthStatus;
  diseaseName?: string;
  estimatedAge?: string;
  reminderEnabled: boolean;
  preferredTime?: string;
  fertilizerTip?: string;
  fertilizerType?: string;
  fertilizerFrequency?: string;
  healthHistory?: HealthLogEntry[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  plantOrigin?: string;
  category?: 'fertilizer' | 'substrate' | 'tool' | 'pest_control' | 'other';
  completed: boolean;
  notes?: string;
  createdAt: number;
}

export interface SamplePlantPhoto {
  id: string;
  title: string;
  species: string;
  condition: string;
  dataUrl: string;
  category: 'sick' | 'healthy' | 'warning';
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  registeredAt: string;
  planStatus: string;
  isPaidPlan?: boolean;
  trialStartedAt?: number;
  trialExpiresAt?: number;
  hasPaidAfterTrial?: boolean;
  isSubscriptionTerminated?: boolean;
}
