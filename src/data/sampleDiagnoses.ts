import { PlantDiagnosisResult } from '../types';

export const SAMPLE_DIAGNOSES: Record<string, Omit<PlantDiagnosisResult, 'id' | 'timestamp' | 'imageUrl'>> = {
  'monstera-healthy': {
    species: {
      commonName: 'Costela-de-Adão',
      scientificName: 'Monstera deliciosa',
      family: 'Araceae',
      description: 'Planta tropical nativa do México, famosa por suas folhas grandes com recortes naturais (fenestrações) que ajudam a resistir a ventos fortes.',
    },
    healthStatus: 'healthy',
    estimatedAge: 'Aproximadamente 2 a 3 anos (folhas maduras com fenestrações bem formadas e nós desenvolvidos)',
    growthStage: 'Planta jovem em fase adulta vigorosa',
    diagnosis: {
      isHealthy: true,
      diseaseName: 'Nenhuma doença detectada (Planta Perfeitamente Sadia!)',
      severity: 'nenhuma',
      explanation: 'As folhas apresentam coloração verde-esmeralda profunda uniforme, bom turgor celular, sem manchas fúngicas ou pragas. A planta está muito bem cuidada!',
      causes: [
        'Boa rotina de luminosidade indireta',
        'Substrato com drenagem adequada',
        'Rega balanceada sem encharcamento',
      ],
    },
    recoveryPlan: {
      immediateAction: 'Continue com a rotina atual! Apenas limpe a poeira das folhas com um pano macio e úmido uma vez por mês.',
      whatItNeeds: 'Ela precisa apenas de manutenção da umidade ambiente e claridade constante para continuar abrindo novas folhas recortadas.',
      treatmentSteps: [
        'Mantenha a planta em local com muita luz indireta.',
        'Regue quando o substrato secar nos primeiros centímetros.',
        'Se o ar estiver muito seco, borrife água ao redor da folhagem pela manhã.',
      ],
      thingsToAvoid: [
        'Não coloque em sol direto escaldante entre 11h e 15h para não queimar as folhas.',
        'Não deixe pratinho com água acumulada embaixo do vaso.',
      ],
    },
    quickCareTips: {
      watering: {
        frequency: 'A cada 4 a 6 dias (teste do dedo)',
        daysInterval: 5,
        tip: 'Toque a terra: se o dedo sair limpo, pode regar abundantemente até sair água pelos furos do vaso.',
      },
      sunlight: {
        level: 'Luz indireta brilhante / Meia-sombra',
        tip: 'Perto de uma janela clara, mas protegida dos raios de sol direto forte.',
      },
      soil: 'Substrato aerado rico em matéria orgânica com casca de pinus, fibra de coco e perlita.',
      fertilizer: 'Adubo NPK 10-10-10 ou biofertilizante líquido uma vez ao mês na primavera e verão.',
    },
    scientificSources: [
      {
        institution: 'Instituto Agronômico de Campinas (IAC)',
        referenceNote: 'Manual de Cultivo e Nutrição de Folhagens Tropicais.',
      },
      {
        institution: 'Royal Horticultural Society (RHS)',
        referenceNote: 'Guia Botânico de Aráceas e Plantas de Interior.',
      },
    ],
    funFact: 'Na natureza, os furos nas folhas da Monstera permitem que a luz do sol passe para as folhas inferiores e reduzem a força dos ventos fortes da floresta!',
  },
  'tomato-blight': {
    species: {
      commonName: 'Tomateiro',
      scientificName: 'Solanum lycopersicum',
      family: 'Solanaceae',
      description: 'Planta hortícola anual de crescimento rápido, amplamente cultivada em hortas caseiras e na agricultura familiar.',
    },
    healthStatus: 'sick',
    estimatedAge: 'Aproximadamente 3 a 4 meses (planta adulta com ramos produtivos e frutos em formação)',
    growthStage: 'Planta adulta em frutificação',
    diagnosis: {
      isHealthy: false,
      diseaseName: 'Pinta-Preta do Tomateiro (Alternariose)',
      severity: 'moderada',
      explanation: 'Fungo comum que começa nas folhas mais velhas de baixo, criando manchas escuras com anéis concêntricos parecendo um alvo, rodeadas por uma área amarelada.',
      causes: [
        'Molhamento contínuo das folhas durante as regas',
        'Respingo de terra contaminada nas folhas inferiores',
        'Falta de circulação de ar entre as ramas da planta',
      ],
    },
    fungalAnalysis: {
      isFungusDetected: true,
      fungusCommonName: 'Pinta-Preta / Alternariose do Tomateiro',
      fungusScientificName: 'Alternaria solani',
      fungusType: 'pinta_preta',
      fungalSymptomsIdentified: [
        'Manchas foliares castanhas a pretas circulares com anéis concêntricos (formato de alvo)',
        'Halo amarelado ao redor das lesões',
        'Secamento prematuro das folhas da base para o topo',
      ],
      riskToOtherPlants: 'alto',
      naturalTreatments: [
        {
          recipeName: 'Calda de Leite Cru a 10% (Fungicida Biológico Natural)',
          ingredients: '100 ml de leite integral cru (ou pasteurizado) + 900 ml de água limpa',
          preparationAndApplication: 'Misture bem o leite na água em um borrifador limpo. Pulverize sobre todas as folhas (frente e verso) no início da manhã ou fim de tarde. O leite desenvolve bactérias benéficas que competem com o fungo e criam um filme protetor rico em proteínas.',
          frequency: 'Aplicar a cada 5 a 7 dias, ou após qualquer chuva forte.',
        },
        {
          recipeName: 'Extrato de Alho e Própolis (Anti-fúngico Potente)',
          ingredients: '3 dentes de alho amassados + 10 gotas de extrato de própolis + 1 litro de água',
          preparationAndApplication: 'Bata o alho com um copo de água no liquidificador, coe bem com pano fino e complete para 1 litro. Adicione o própolis. Pulverize no solo e nas folhas baixas para sanitizar esporos.',
          frequency: 'Aplicar a cada 7 dias como tratamento de choque.',
        },
        {
          recipeName: 'Calda Bordalesa Orgânica',
          ingredients: 'Sulfato de cobre e cal virgem (disponível pronto em floriculturas como fungicida cúprico)',
          preparationAndApplication: 'Dilua conforme a embalagem em água fria e borrife nas hastes e folhagem não infectada para criar barreira física mineral contra penetração de hifas fúngicas.',
          frequency: 'A cada 15 dias em dias secos.',
        },
      ],
      culturalControlTips: [
        'Poda sanitária imediata: corte todas as folhas infectadas com tesoura desinfetada com álcool 70° e jogue no lixo comum (nunca na compostagem).',
        'Rega de base: molhe estritamente o substrato, nunca jogue água por cima das folhas.',
        'Mulching (cobertura morta): forre a terra com casca de pinus, folhas secas ou serragem para a água da rega não respingar solo contaminado nas folhas de cima.',
        'Isolamento: afaste temporariamente de outros tomateiros, batatas ou pimentões para conter o contágio.',
      ],
    },
    recoveryPlan: {
      immediateAction: 'Corte imediatamente com tesoura limpa todas as folhas de baixo que apresentarem as manchas escuras e descarte-as no lixo (não composte).',
      whatItNeeds: 'Ela precisa que suas folhas fiquem sempre secas e de uma poda de limpeza na base para ventilar o caule.',
      treatmentSteps: [
        'Pode todas as folhas a menos de 20 cm do solo.',
        'Mude a forma de regar: jogue água estritamente na terra, nunca por cima das folhas.',
        'Cubra o solo do vaso com folhas secas ou serragem (mulching) para evitar que a água respingue terra nas folhas.',
        'Aplique calda bordalesa ou solução de leite a 10% (1 parte de leite para 9 de água) pulverizada semanalmente.',
      ],
      thingsToAvoid: [
        'Nunca molhe a folhagem ao final da tarde ou à noite.',
        'Não deixe as folhas doentes caídas no vaso.',
      ],
    },
    quickCareTips: {
      watering: {
        frequency: 'A cada 2 dias (solo sempre úmido sem encharcar)',
        daysInterval: 2,
        tip: 'Regue de manhã cedo diretamente na base da raiz.',
      },
      sunlight: {
        level: 'Sol Pleno (mínimo de 5 a 6 horas de sol direto diário)',
        tip: 'Tomateiros adoram bastante sol para produzir frutos doces e firmes.',
      },
      soil: 'Terra adubada com composto orgânico, fértil e bem drenada.',
      fertilizer: 'Farinha de osso ou adubo rico em Fósforo e Potássio (NPK 4-14-8) para estimular frutos.',
    },
    scientificSources: [
      {
        institution: 'Embrapa Hortaliças',
        referenceNote: 'Circular Técnica nº 85 - Manejo Integrado da Pinta-Preta no Tomateiro.',
      },
      {
        institution: 'Instituto Biológico de São Paulo',
        referenceNote: 'Guia de Doenças Fúngicas em Olerícolas.',
      },
    ],
    funFact: 'O tomateiro pertence à mesma família botânica da berinjela, da batata e dos pimentões (Solanaceae)!',
  },
  'rose-mildew': {
    species: {
      commonName: 'Roseira de Jardim',
      scientificName: 'Rosa grandiflora',
      family: 'Rosaceae',
      description: 'Arbusto ornamental tradicional com floração perfumada e ramagens espinhosas.',
    },
    healthStatus: 'sick',
    estimatedAge: 'Aproximadamente 1 a 2 anos (arbusto jovem bem ramificado com botões florais)',
    growthStage: 'Planta jovem em fase de floração',
    diagnosis: {
      isHealthy: false,
      diseaseName: 'Oídio / Mofo Branco (Podosphaera pannosa)',
      severity: 'moderada',
      explanation: 'Fungo que se manifesta como uma camada de pó fino esbranquiçado sobre as folhas jovens, brotos e botões florais, causando enrolamento das folhas.',
      causes: [
        'Dias quentes seguidos de noites frescas e úmidas',
        'Falta de circulação de ar ao redor do arbusto',
        'Excesso de sombra e pouca insolação direta',
      ],
    },
    fungalAnalysis: {
      isFungusDetected: true,
      fungusCommonName: 'Oídio / Mofo Branco das Rosas',
      fungusScientificName: 'Podosphaera pannosa (syn. Sphaerotheca pannosa)',
      fungusType: 'oídio',
      fungalSymptomsIdentified: [
        'Camada de micélio e esporos pulverulentos brancos a acinzentados na face superior das folhas',
        'Deformação e enrolamento das folhas e brotos novos',
        'Abortamento ou abertura defeituosa dos botões florais',
      ],
      riskToOtherPlants: 'moderado',
      naturalTreatments: [
        {
          recipeName: 'Solução Fungistática de Bicarbonato de Sódio e Sabão Neutro',
          ingredients: '1 colher de chá (5g) de bicarbonato de sódio + 3 gotas de detergente neutro ou sabão de coco líquido + 1 litro de água morna',
          preparationAndApplication: 'Dissolva o bicarbonato na água e misture o sabão delicadamente. O bicarbonato altera o pH da superfície foliar, impedindo a germinação dos esporos do oídio, enquanto o sabão quebra a tensão superficial e fixa o produto.',
          frequency: 'Pulverizar a cada 5 dias, sempre no fim da tarde (nunca sob sol forte).',
        },
        {
          recipeName: 'Calda de Leite Integral a 20%',
          ingredients: '200 ml de leite integral + 800 ml de água limpa',
          preparationAndApplication: 'Borrife na planta sob sol da manhã: a radiação solar sobre a lactoferrina do leite gera radicais livres antissépticos naturais que desidratam o fungo em horas.',
          frequency: 'Pulverizar semanalmente até o pó branco desaparecer por completo.',
        },
        {
          recipeName: 'Infusão de Cavalinha (Equisetum)',
          ingredients: '50g de cavalinha seca fervida em 1 litro de água por 15 minutos',
          preparationAndApplication: 'Rica em silício natural, fortalece as paredes celulares da planta tornando-a impenetrável aos fungos.',
          frequency: 'Aplicar a cada 10 dias nas folhas e no solo.',
        },
      ],
      culturalControlTips: [
        'Mova a roseira para local com pelo menos 5 a 6 horas de sol direto diário: o oídio não suporta radiação solar direta intensa.',
        'Realize uma poda de aeração: elimine galhos secos e ramos cruzados no centro para permitir que o vento circule livremente.',
        'Evite adubos ricos puramente em nitrogênio enquanto houver oídio, pois brotações excessivamente tenras facilitam a propagação.',
      ],
    },
    recoveryPlan: {
      immediateAction: 'Pode os brotos mais deformados e mude a roseira para o local com mais sol da casa.',
      whatItNeeds: 'Ela precisa de muito sol direto para desidratar os esporos do fungo e boa circulação de vento.',
      treatmentSteps: [
        'Faça uma poda leve nos galhos internos para abrir o centro da planta ao vento.',
        'Pulverize uma solução caseira de 1 colher de chá de bicarbonato de sódio + algumas gotas de detergente neutro em 1 litro de água a cada 5 dias.',
        'Regue apenas a base da planta.',
      ],
      thingsToAvoid: [
        'Não borrife remédios sob sol forte do meio-dia para não queimar as pétalas.',
        'Não use adubação nitrogenada em excesso, pois brotos muito tenros atraem mais oídio.',
      ],
    },
    quickCareTips: {
      watering: {
        frequency: 'A cada 3 a 4 dias',
        daysInterval: 3,
        tip: 'Regue profundamente na raiz quando o solo superficial estiver seco.',
      },
      sunlight: {
        level: 'Sol Pleno (6 horas de sol direto por dia)',
        tip: 'Essencial para evitar fungos e estimular rosas grandes e perfumadas.',
      },
      soil: 'Solo argilo-arenoso rico em matéria orgânica com pH levemente ácido (6.0 a 6.5).',
      fertilizer: 'Esterco curtido ou NPK 10-10-10 ao redor da copa a cada 40 dias.',
    },
    scientificSources: [
      {
        institution: 'Instituto Agronômico de Campinas (IAC)',
        referenceNote: 'Boletim de Fitossanidade em Floricultura e Plantas Ornamentais.',
      },
      {
        institution: 'Royal Horticultural Society (RHS)',
        referenceNote: 'Controle Natural de Oídio em Roseiras.',
      },
    ],
    funFact: 'Os fósseis mais antigos de roseiras datam de mais de 35 milhões de anos atrás!',
  },
  'succulent-overwater': {
    species: {
      commonName: 'Suculenta Echeveria',
      scientificName: 'Echeveria elegans',
      family: 'Crassulaceae',
      description: 'Suculenta mexicana de roseta densa azul-acinzentada, adaptada para armazenar água em suas folhas carnudas em climas áridos.',
    },
    healthStatus: 'warning',
    estimatedAge: 'Aproximadamente 1 ano (roseta formada de diâmetro médio)',
    growthStage: 'Planta jovem adaptando-se a vaso',
    diagnosis: {
      isHealthy: false,
      diseaseName: 'Estresse por Excesso de Rega (Encharcamento Radicular)',
      severity: 'baixa',
      explanation: 'As folhas da base estão ficando amareladas, moles e translúcidas porque o vaso reteve mais água do que as raízes conseguem absorver.',
      causes: [
        'Regas frequentes antes do substrato secar completamente',
        'Vaso sem furo de drenagem ou terra muito compacta',
        'Falta de luz solar direta suficiente',
      ],
    },
    recoveryPlan: {
      immediateAction: 'Pare de regar imediatamente! Retire com delicadeza as folhas moles e translúcidas da base.',
      whatItNeeds: 'Ela precisa que o solo seque 100% até ficar estalando de seco antes de receber qualquer nova gota de água.',
      treatmentSteps: [
        'Mude a suculenta para um local bem ensolarado.',
        'Se o vaso não tiver furo, transplante urgentemente para um vaso furado.',
        'Misture areia grossa ou perlita à terra para deixá-la bem soltinha e arenosa.',
      ],
      thingsToAvoid: [
        'Nunca regue se a terra ainda estiver úmida ao toque.',
        'Não deixe água acumulada no centro da roseta (pode apodrecer o miolo).',
      ],
    },
    quickCareTips: {
      watering: {
        frequency: 'A cada 10 a 14 dias (somente com solo 100% seco)',
        daysInterval: 12,
        tip: 'Mergulhe um palito de dente na terra: só regue se sair totalmente limpo e seco.',
      },
      sunlight: {
        level: 'Sol Pleno ou Meia-Sombra bem clara (4 a 5h de sol)',
        tip: 'A luz solar evita que a suculenta estique demais (estiolamento) e perca a forma de flor.',
      },
      soil: 'Substrato específico para cactos e suculentas com 50% de areia grossa lavada ou perlita.',
      fertilizer: 'Adubo para cactos e suculentas diluído na metade da dose recomendada a cada 2 meses.',
    },
    scientificSources: [
      {
        institution: 'Instituto Agronômico de Campinas (IAC)',
        referenceNote: 'Manejo Hídrico de Plantas Suculentas e Cactáceas.',
      },
      {
        institution: 'Jardim Botânico do Rio de Janeiro',
        referenceNote: 'Fisiologia Vegetal em Espécies de Clima Árido (Metabolismo CAM).',
      },
    ],
    funFact: 'As suculentas usam um tipo especial de respiração chamado CAM, abrindo seus poros foliares apenas durante a noite para não perder água no calor do dia!',
  },
};
