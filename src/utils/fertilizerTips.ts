import { GardenPlant } from '../types';

export interface FertilizerAdvice {
  fertilizerType: string;
  frequency: string;
  organicAlternative: string;
  applicationTip: string;
  nutrientFocus: string;
  categoryBadge: string;
}

/**
 * Returns tailored fertilizer recommendations (type, frequency, organic alternative,
 * and application guidelines) based on the plant's species and characteristics.
 */
export function getFertilizerAdviceForPlant(plant: GardenPlant): FertilizerAdvice {
  const common = (plant.speciesCommon || plant.name || '').toLowerCase();
  const scientific = (plant.speciesScientific || '').toLowerCase();

  // 1. Hortaliças e Frutíferas (Tomate, Pimenta, Morango, Frutas, Legumes)
  if (
    common.includes('tomate') ||
    scientific.includes('solanum') ||
    scientific.includes('lycopersicum') ||
    common.includes('pimenta') ||
    common.includes('morango') ||
    common.includes('pimentão') ||
    common.includes('berinjela') ||
    common.includes('limoeiro') ||
    common.includes('árvore frutífera') ||
    common.includes('laranjeira')
  ) {
    return {
      fertilizerType: 'NPK 04-14-08 (Foco em Fósforo e Potássio)',
      frequency: 'A cada 15 a 20 dias (fases vegetativa e floração)',
      organicAlternative: 'Farinha de ossos + Cinzas de madeira + Casca de ovo moída (Cálcio)',
      nutrientFocus: 'Fósforo (P) e Cálcio para floração abundante e prevenção de podridão apical nos frutos',
      applicationTip: 'Regue a terra antes de adubar. Distribua ao redor da planta na borda do vaso/canteiro, nunca encostado ao caule.',
      categoryBadge: 'Frutífera / Horta'
    };
  }

  // 2. Folhagens Tropicais de Grande Porte e Aráceas (Monstera, Costela-de-Adão, Filodendro, Jiboia, Zamioculca)
  if (
    common.includes('costela-de-adão') ||
    common.includes('monstera') ||
    scientific.includes('monstera') ||
    common.includes('jiboia') ||
    scientific.includes('epipremnum') ||
    common.includes('filodendro') ||
    scientific.includes('philodendron') ||
    common.includes('zamioculca') ||
    scientific.includes('zamioculcas') ||
    common.includes('antúrio') ||
    common.includes('pacová') ||
    common.includes('comigo-ninguém-pode') ||
    common.includes('calatéia') ||
    common.includes('maranta')
  ) {
    return {
      fertilizerType: 'NPK 10-10-10 Balanceado (Líquido ou Solúvel) ou Húmus de Minhoca',
      frequency: 'A cada 30 a 45 dias na primavera e verão (suspender no inverno)',
      organicAlternative: 'Húmus de minhoca (2 a 3 colheres no substrato) ou Bokashi orgânico',
      nutrientFocus: 'Nitrogênio (N) e Magnésio para folhas largas, firmes, viçosas e fenestrações perfeitas',
      applicationTip: 'Nunca adube sobre a terra seca. Umedeça o solo antes da aplicação para proteger as raízes capilares contra queimaduras por sais.',
      categoryBadge: 'Folhagem Tropical'
    };
  }

  // 3. Cactos, Suculentas e Espadas (Echeveria, Cacto, Espada-de-São-Jorge, Sansevieria)
  if (
    common.includes('suculenta') ||
    common.includes('cacto') ||
    common.includes('espada') ||
    scientific.includes('sansevieria') ||
    scientific.includes('dracaena trifasciata') ||
    scientific.includes('crassula') ||
    scientific.includes('echeveria') ||
    scientific.includes('cactaceae')
  ) {
    return {
      fertilizerType: 'NPK 06-18-28 ou Fertilizante Específico para Cactos (Baixo Nitrogênio)',
      frequency: 'A cada 60 dias (apenas em meses quentes; repouso total no inverno)',
      organicAlternative: 'Farinha de casca de ovo (cálcio) e leve pitada de torta de mamona bem curtida',
      nutrientFocus: 'Potássio e micronutrientes para enrijecer tecidos e resistir a períodos de seca',
      applicationTip: 'Use metade da dosagem recomendada na embalagem. O excesso de nitrogênio amolece os tecidos e causa podridão.',
      categoryBadge: 'Cacto & Suculenta'
    };
  }

  // 4. Orquídeas e Epífitas (Phalaenopsis, Cattleya, Vanda, Dendrobium)
  if (
    common.includes('orquídea') ||
    scientific.includes('orchid') ||
    scientific.includes('phalaenopsis') ||
    scientific.includes('cattleya') ||
    scientific.includes('dendrobium')
  ) {
    return {
      fertilizerType: 'NPK 20-20-20 (Manutenção) ou NPK 09-45-15 (Floração)',
      frequency: 'A cada 15 dias em dosagem muito suave (1/4 da dose de bula)',
      organicAlternative: 'Bokashi especial para orquídeas ou chá de esterco bem filtrado',
      nutrientFocus: 'Micronutrientes quelatados (Ferro, Zinco, Boro) e fósforo pré-floração',
      applicationTip: 'Molhe bem as raízes e a casca com água pura antes de borrifar a solução de adubo nas folhas e raízes pela manhã.',
      categoryBadge: 'Orquídea / Epífita'
    };
  }

  // 5. Samambaias e Plantas de Sombra Úmida (Nephrolepis, Asplenium, Avenca)
  if (
    common.includes('samambaia') ||
    common.includes('avenca') ||
    common.includes('asplênio') ||
    scientific.includes('nephrolepis') ||
    scientific.includes('asplenium')
  ) {
    return {
      fertilizerType: 'Torta de Mamona + Farinha de Ossos ou NPK 10-10-10 líquido bem diluído',
      frequency: 'A cada 30 dias na primavera e no verão',
      organicAlternative: 'Húmus de minhoca líquido suave borrifado ou incorporado à borda do vaso',
      nutrientFocus: 'Nitrogênio suave e matéria orgânica que mantém o pH equilibrado',
      applicationTip: 'Samambaias têm raízes muito sensíveis. Prefira adubação orgânica e nunca aplique adubos químicos concentrados.',
      categoryBadge: 'Samambaia & Pteridófita'
    };
  }

  // 6. Ervas Aromáticas e Temperos (Manjericão, Alecrim, Hortelã, Tomilho, Salsa, Cebolinha)
  if (
    common.includes('manjericão') ||
    common.includes('alecrim') ||
    common.includes('hortelã') ||
    common.includes('tomilho') ||
    common.includes('salsa') ||
    common.includes('cebolinha') ||
    common.includes('orégano') ||
    common.includes('coentro') ||
    scientific.includes('ocimum') ||
    scientific.includes('mentha') ||
    scientific.includes('rosmarinus') ||
    scientific.includes('salvia')
  ) {
    return {
      fertilizerType: 'Adubo 100% Orgânico (Húmus de Minhoca ou Composto Curado)',
      frequency: 'A cada 25 a 30 dias na terra superficial',
      organicAlternative: 'Compostagem doméstica curtida e biofertilizante fermentado diluído a 10%',
      nutrientFocus: 'Microrganismos benéficos e matéria orgânica viva para intensificar óleos essenciais',
      applicationTip: 'Como as folhas são colhidas para alimentação direta, evite adubos sintéticos químicos.',
      categoryBadge: 'Erva Aromática'
    };
  }

  // 7. Flores e Arbustos com Flor (Rosas, Hibiscos, Azaleias, Primaveras, Hortênsias)
  if (
    common.includes('rosa') ||
    common.includes('hibisco') ||
    common.includes('azaleia') ||
    common.includes('hortênsia') ||
    common.includes('gerânio') ||
    common.includes('begônia') ||
    common.includes('lírio')
  ) {
    return {
      fertilizerType: 'NPK 04-14-08 ou NPK 15-30-15 (Estimulante de Floração)',
      frequency: 'A cada 20 a 30 dias no período que antecede e durante a floração',
      organicAlternative: 'Farinha de ossos com cinzas de queima de madeira limpa',
      nutrientFocus: 'Fósforo (P) e Potássio (K) para brotação de botões e pétalas fortes',
      applicationTip: 'Aplique na terra umedecida na linha da projeção da copa, nunca molhando as pétalas abertas.',
      categoryBadge: 'Flor & Arbusto Florífero'
    };
  }

  // 8. Padrão / Informação específica vinda da análise de diagnóstico
  const customTip = plant.fertilizerTip ? plant.fertilizerTip.trim() : '';

  return {
    fertilizerType: plant.fertilizerType || (customTip ? 'Adubo equilibrado recomendado na análise' : 'NPK 10-10-10 ou Húmus de Minhoca'),
    frequency: plant.fertilizerFrequency || 'A cada 30 a 45 dias no período de crescimento ativo (primavera/verão)',
    organicAlternative: 'Húmus de minhoca (2 colheres sobre o solo) ou Bokashi orgânico',
    nutrientFocus: 'Equilíbrio de Nitrogênio, Fósforo e Potássio com micronutrientes',
    applicationTip: customTip || 'Regue a planta antes de adubar. Nunca aplique fertilizante sobre raízes ou substrato seco.',
    categoryBadge: 'Planta de Jardim'
  };
}
