import { GardenPlant } from '../types';

export type SeasonKey = 'spring' | 'summer' | 'autumn' | 'winter';

export interface SeasonInfo {
  key: SeasonKey;
  name: string;
  tagline: string;
  period: string;
  badgeColor: string;
  accentBorder: string;
  bgLight: string;
  generalTips: {
    watering: string;
    fertilizer: string;
    sunlight: string;
    maintenance: string;
  };
}

export const SEASONS: Record<SeasonKey, SeasonInfo> = {
  spring: {
    key: 'spring',
    name: 'Primavera',
    tagline: 'Despertar e Novos Brotos',
    period: '22 de Setembro a 21 de Dezembro',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    accentBorder: 'border-emerald-200',
    bgLight: 'bg-emerald-50/70',
    generalTips: {
      watering: 'Com o aumento gradual da temperatura, a terra seca mais depressa. Verifique a umidade com mais frequência.',
      fertilizer: 'É a melhor época do ano para adubar! Suas plantas estão acordando do repouso e precisam de energia para brotar.',
      sunlight: 'Aproveite o sol suave da manhã para que as novas folhas façam fotossíntese sem risco de queimaduras.',
      maintenance: 'Retire folhas secas do inverno anterior e faça o transplante para vasos maiores caso as raízes estejam saindo pelos furos.',
    },
  },
  summer: {
    key: 'summer',
    name: 'Verão',
    tagline: 'Calor e Rápida Evaporação',
    period: '21 de Dezembro a 20 de Março',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
    accentBorder: 'border-amber-200',
    bgLight: 'bg-amber-50/70',
    generalTips: {
      watering: 'Evaporação máxima! Regue sempre de manhãzinha ou no fim da tarde. Jamais regue sob sol quente do meio-dia.',
      fertilizer: 'Mantenha adubações leves com húmus de minhoca ou adubo diluído. Evite excesso químico no calor forte.',
      sunlight: 'Cuidado com o sol a pino: mesmo plantas que amam sol podem precisar de proteção se o calor for escaldante.',
      maintenance: 'Borrife água ao redor da folhagem de plantas tropicais em dias muito secos para manter a umidade do ar.',
    },
  },
  autumn: {
    key: 'autumn',
    name: 'Outono',
    tagline: 'Transição e Redução de Ritmo',
    period: '20 de Março a 21 de Junho',
    badgeColor: 'bg-orange-100 text-orange-800 border-orange-300',
    accentBorder: 'border-orange-200',
    bgLight: 'bg-orange-50/70',
    generalTips: {
      watering: 'As temperaturas começam a cair e a terra demora mais para secar. Espace as regas em 1 ou 2 dias.',
      fertilizer: 'Vá reduzindo a adubação gradativamente. As plantas estão se preparando para o repouso vegetativo.',
      sunlight: 'O sol muda de ângulo: posicione as plantas mais perto de janelas iluminadas para capturar a luz mais fraca.',
      maintenance: 'Limpe folhas caídas sobre a terra para evitar o surgimento de fungos e mofo com a umidade fresca.',
    },
  },
  winter: {
    key: 'winter',
    name: 'Inverno',
    tagline: 'Repouso e Proteção contra o Frio',
    period: '21 de Junho a 22 de Setembro',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
    accentBorder: 'border-sky-200',
    bgLight: 'bg-sky-50/70',
    generalTips: {
      watering: 'A rega deve ser bem mais espaçada. A água fria e o solo molhado no inverno apodrecem raízes com facilidade.',
      fertilizer: 'Suspenda ou reduza ao mínimo adubos químicos. A maioria das plantas está em dormência e não absorve nutrientes.',
      sunlight: 'Coloque as plantas nos locais mais claros da casa para compensar os dias mais curtos e frios.',
      maintenance: 'Proteja as plantas de correntes de vento gelado e nunca as deixe perto de saídas de ar-condicionado.',
    },
  },
};

/**
 * Detect current season in Southern Hemisphere (Brazil)
 */
export function getCurrentSeason(date: Date = new Date()): SeasonKey {
  const month = date.getMonth(); // 0 = Jan, 11 = Dec
  const day = date.getDate();

  // Southern Hemisphere seasonal calendar:
  // Summer: Dec 21 - Mar 20
  // Autumn: Mar 21 - Jun 20
  // Winter: Jun 21 - Sep 21
  // Spring: Sep 22 - Dec 20

  if ((month === 11 && day >= 21) || month === 0 || month === 1 || (month === 2 && day < 21)) {
    return 'summer';
  } else if ((month === 2 && day >= 21) || month === 3 || month === 4 || (month === 5 && day < 21)) {
    return 'autumn';
  } else if ((month === 5 && day >= 21) || month === 6 || month === 7 || (month === 8 && day < 22)) {
    return 'winter';
  } else {
    return 'spring';
  }
}

export interface PlantSeasonalAdvice {
  seasonName: string;
  recommendedWaterInterval: number;
  intervalDelta: number; // -1 (more frequent), +1 (less frequent), 0 (normal)
  headline: string;
  specificTip: string;
  alert?: string;
}

export function getSeasonalCareForPlant(plant: GardenPlant, seasonKey: SeasonKey): PlantSeasonalAdvice {
  const baseInterval = plant.wateringIntervalDays || 4;
  const nameLower = (plant.speciesCommon + ' ' + plant.speciesScientific + ' ' + plant.name).toLowerCase();

  // Categorize plant type
  const isSucculent = nameLower.includes('suculenta') || nameLower.includes('echeveria') || nameLower.includes('cacto') || nameLower.includes('crassula');
  const isTropical = nameLower.includes('monstera') || nameLower.includes('costela') || nameLower.includes('filodendro') || nameLower.includes('jiboia') || nameLower.includes('antúrio') || nameLower.includes('samambaia');
  const isVegetable = nameLower.includes('tomate') || nameLower.includes('hortelã') || nameLower.includes('manjericão') || nameLower.includes('alface') || nameLower.includes('pimenta');
  const isFlower = nameLower.includes('rosa') || nameLower.includes('orquídea') || nameLower.includes('azaleia') || nameLower.includes('hibisco');

  if (seasonKey === 'spring') {
    let delta = 0;
    let headline = 'Fase de brotação ativa';
    let specificTip = 'A planta está despertando. Mantenha o solo úmido ao toque e adube com matéria orgânica.';

    if (isSucculent) {
      delta = -2;
      headline = 'Retomada de crescimento';
      specificTip = 'Aumente ligeiramente a rega comparada ao inverno, sempre aguardando o substrato secar por completo.';
    } else if (isVegetable) {
      delta = -1;
      headline = 'Desenvolvimento rápido';
      specificTip = 'Regas constantes no início da manhã. Boa hora para incorporar húmus e adubo rico em fósforo.';
    } else if (isTropical) {
      delta = -1;
      headline = 'Emissão de novas folhas';
      specificTip = 'Limpe as folhas velhas e garanta boa claridade filtrada para incentivar brotos vigorosos.';
    } else if (isFlower) {
      delta = 0;
      headline = 'Formação de botões';
      specificTip = 'Proteja os novos brotos florais de ventos fortes e garanta luz solar generosa.';
    }

    const recommended = Math.max(1, baseInterval + delta);
    return {
      seasonName: 'Primavera',
      recommendedWaterInterval: recommended,
      intervalDelta: delta,
      headline,
      specificTip,
    };
  }

  if (seasonKey === 'summer') {
    let delta = isSucculent ? -1 : -2;
    if (baseInterval <= 2) delta = -1;

    let headline = 'Atenção à evaporação rápida';
    let specificTip = 'O calor intenso seca o vaso rapidamente. Regue nas horas frescas e verifique o solo diariamente.';

    if (isSucculent) {
      headline = 'Cuidado com sol escaldante';
      specificTip = 'Embora resista ao calor, o sol extremo do meio-dia pode queimar as folhas em vasos pequenos.';
    } else if (isVegetable) {
      headline = 'Hidratação constante';
      specificTip = 'Tomates e hortaliças sofrem muito se o solo secar totalmente. Mantenha cobertura morta no vaso.';
    } else if (isTropical) {
      headline = 'Gosta de umidade no ar';
      specificTip = 'Borrife água ao redor da folhagem de manhã cedo para compensar o ar quente e seco.';
    }

    const recommended = Math.max(1, baseInterval + delta);
    return {
      seasonName: 'Verão',
      recommendedWaterInterval: recommended,
      intervalDelta: delta,
      headline,
      specificTip,
      alert: 'Nunca regue sob sol quente a pino para não cozinhar as raízes.',
    };
  }

  if (seasonKey === 'autumn') {
    let delta = 1;
    let headline = 'Desaceleração do metabolismo';
    let specificTip = 'Com noites mais frescas, o vaso retém água por mais tempo. Espace as regas gradualmente.';

    if (isSucculent) {
      delta = 2;
      headline = 'Preparação para o frio';
      specificTip = 'Diminua bem as regas para evitar fungos com a queda gradual de temperatura.';
    } else if (isVegetable) {
      delta = 0;
      headline = 'Última colheita ou podas';
      specificTip = 'Aproveite para colher e podar galhos velhos antes que o frio chegue.';
    }

    const recommended = Math.max(1, baseInterval + delta);
    return {
      seasonName: 'Outono',
      recommendedWaterInterval: recommended,
      intervalDelta: delta,
      headline,
      specificTip,
    };
  }

  // Winter
  let delta = isSucculent ? 4 : isVegetable ? 1 : 2;
  let headline = 'Repouso de inverno';
  let specificTip = 'A planta bebe menos água. Reduza as regas e proteja de correntes de ar frio.';

  if (isSucculent) {
    headline = 'Risco alto de podridão';
    specificTip = 'Regue muito pouco. Suculentas toleram seca no frio, mas solo encharcado gelado mata a raiz rapidamente.';
  } else if (isTropical) {
    headline = 'Sensível ao ar condicionado';
    specificTip = 'Mantenha longe de janelas abertas à noite e correntes de ar polar. Apenas regue quando a terra secar bem.';
  }

  const recommended = Math.max(1, baseInterval + delta);
  return {
    seasonName: 'Inverno',
    recommendedWaterInterval: recommended,
    intervalDelta: delta,
    headline,
    specificTip,
    alert: 'Solo encharcado no inverno é a principal causa de morte por apodrecimento de raízes.',
  };
}
