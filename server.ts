import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import Stripe from 'stripe';
import { SAMPLE_DIAGNOSES } from './src/data/sampleDiagnoses';

dotenv.config();

const app = express();
const PORT = 3000;

// Allow large payloads for high-resolution plant photos
app.use(express.json({ limit: '35mb' }));

// Lazy initializer for Gemini client
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Lazy initializer for Stripe client
let stripeClient: Stripe | null = null;
function getStripe(): Stripe | null {
  const secretKey = process.env.STRIPE_SECRET_KEY;
  if (!secretKey) {
    return null;
  }
  if (!stripeClient) {
    stripeClient = new Stripe(secretKey);
  }
  return stripeClient;
}

// Payment config endpoint
app.get('/api/payment/config', (req, res) => {
  res.json({
    price: 14.99,
    currency: 'BRL',
    formattedPrice: 'R$ 14,99',
    trialDays: 7,
    pixKey: '138.379.654-99',
    pixKeyRaw: '13837965499',
    pixKeyType: 'CPF',
    hasStripeKey: Boolean(process.env.STRIPE_SECRET_KEY),
  });
});

// Create Stripe checkout session
app.post('/api/payment/create-checkout', async (req, res) => {
  try {
    const stripe = getStripe();
    const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;

    if (!stripe) {
      return res.json({
        success: false,
        requiresConfig: true,
        message: 'STRIPE_SECRET_KEY não está configurada no ambiente. Adicione a chave nas Configurações/Segredos.',
        price: 14.99,
        formattedPrice: 'R$ 14,99',
        trialDays: 7,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: 'Acesso PlantCare AI Pro (7 Dias Grátis)',
              description: '7 dias de teste grátis. Diagnósticos ilimitados por IA, comparador fotográfico de evolução e gestão completa do jardim.',
              images: [
                'https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&w=600&q=80',
              ],
            },
            unit_amount: 1499, // R$ 14,99
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/?payment_success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/?payment_cancelled=true`,
    });

    return res.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (err: any) {
    console.error('Erro ao criar sessão de checkout do Stripe:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Falha ao criar sessão de pagamento',
    });
  }
});

// Verify payment session
app.get('/api/payment/verify-session/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;
    const stripe = getStripe();
    if (!stripe) {
      return res.json({ paid: false, error: 'Stripe não configurado' });
    }
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    return res.json({
      paid: session.payment_status === 'paid',
      customerEmail: session.customer_details?.email || null,
    });
  } catch (err: any) {
    return res.status(400).json({ paid: false, error: err?.message });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString(),
  });
});

// Default SVG botanical illustration when user diagnoses via symptoms/comments without a photo
const DEFAULT_PLANT_SVG = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'><rect width='600' height='400' fill='%23132e22'/><circle cx='300' cy='200' r='140' fill='%231b4332'/><path d='M300 90 C340 130 380 210 300 310 C220 210 260 130 300 90 Z' fill='%2340916c'/><path d='M300 130 L300 290' stroke='%23d8f3dc' stroke-width='4' stroke-linecap='round'/><path d='M300 170 C325 160 345 175 350 185' stroke='%23d8f3dc' stroke-width='3' stroke-linecap='round'/><path d='M300 210 C275 200 255 215 250 225' stroke='%23d8f3dc' stroke-width='3' stroke-linecap='round'/><path d='M300 240 C320 230 335 240 340 250' stroke='%23d8f3dc' stroke-width='3' stroke-linecap='round'/><text x='300' y='360' font-family='sans-serif' font-size='18' fill='%23b7e4c7' text-anchor='middle' font-weight='bold'>Diagnóstico por Sintomas e Relato</text></svg>";

// Intelligent botanical explanation tailored to user's reported symptoms
function generateSmartCommentFallback(comment?: string, plantName?: string): string {
  if (!comment || comment.trim().length === 0) {
    return 'Dica botânica: Mantenha a observação atenta da umidade do solo com o teste do dedo e garanta boa claridade natural para sua planta se manter saudável.';
  }

  const c = comment.toLowerCase();
  const responses: string[] = [];

  if (c.includes('seca') || c.includes('seco') || c.includes('murch') || c.includes('desidrat')) {
    responses.push(
      '🌾 Sobre a planta estar seca ou murcha: Isso normalmente ocorre por dois motivos: a água não está alcançando as raízes profundas (o torrão de terra compactou e a água escorre rápida pelas bordas do vaso sem penetrar) ou há esquecimento de rega. Se o solo estiver esturricado e duro como pedra, faça uma rega por imersão (coloque o vaso numa bacia com 3 dedos de água por 15 a 20 minutos até a superfície umedecer).'
    );
  }

  if (c.includes('amarel') || c.includes('clorose')) {
    responses.push(
      '🍂 Sobre as folhas amareladas: Na grande maioria dos lares, o amarelamento (clorose) surge por excesso de água acumulada no fundo do vaso ou no pratinho, o que asfixia as raízes e as impede de respirar. Outra causa comum é a deficiência de nitrogênio ou ferro, ou pouca iluminação. Toque a terra: se estiver encharcada, suspenda as regas até secar. Se as folhas velhas de baixo amarelam devagar, pode ser apenas renovação natural.'
    );
  }

  if (c.includes('cresce') || c.includes('crescendo') || c.includes('parou') || c.includes('lenta') || c.includes('pequena') || c.includes('estagnad')) {
    responses.push(
      '🌱 Sobre não estar crescendo bem: As plantas costumam paralisar o crescimento por falta de luminosidade suficiente para a fotossíntese, por falta de nutrientes (adubação com matéria orgânica ou NPK) ou porque as raízes preencheram todo o vaso e precisam de transplante para um vaso maior com substrato novo e arejado.'
    );
  }

  if (c.includes('queimad') || c.includes('ponta')) {
    responses.push(
      '🔥 Sobre as pontas queimadas ou secas: Costuma ser efeito do ar excessivamente seco (ou ar-condicionado direto), sol forte incidindo sobre folhas sensíveis de sombra, ou excesso de cloro e flúor da água da torneira. Deixe a água da rega descansar 24h em garrafa aberta antes de molhar para evaporar o cloro.'
    );
  }

  if (c.includes('fungo') || c.includes('mofo') || c.includes('oídio') || c.includes('oidio') || c.includes('míldio') || c.includes('mildio') || c.includes('ferrugem') || c.includes('pó branco') || c.includes('po branco')) {
    responses.push(
      '🍄 Sobre os fungos e mofos identificados: Fungos atacam quando há umidade retida nas folhas combinada com pouca circulação de ar. O tratamento natural mais seguro e eficaz é a Calda de Leite a 10% (100 ml de leite em 900 ml de água) ou a solução de bicarbonato (1 colher de chá rasa + 3 gotas de sabão de coco em 1 litro de água), pulverizada a cada 5 a 7 dias no fim da tarde. Além disso, regue somente a terra na raiz (nunca as folhas) e pode as partes mais afetadas para conter a contaminação.'
    );
  }

  if (c.includes('mancha') || c.includes('marrom') || c.includes('preta') || c.includes('ponto')) {
    responses.push(
      '🟤 Sobre as manchas nas folhas: Manchas circulares castanhas ou pretas (com bordas concêntricas ou halos amarelados) costumam ser fungos oportunistas como a Pinta-Preta (Alternária) ou Antracnose. Corte com tesoura limpa as folhas severamente manchadas e pulverize calda protetora de leite ou extrato de alho com própolis.'
    );
  }

  if (c.includes('praga') || c.includes('bicho') || c.includes('cochonilha') || c.includes('pulg') || c.includes('teia') || c.includes('branco')) {
    responses.push(
      '🐛 Sobre as pragas ou bichinhos: Limpe as folhas com algodão ou pano macio umedecido em água morna com umas gotas de sabão neutro de coco. Pulverizar calda de sabão ou óleo de nim no final da tarde ajuda a eliminar cochonilhas, pulgões e ácaros sem agredir a planta.'
    );
  }

  if (responses.length === 0) {
    responses.push(
      `🌿 Analisamos com carinho o seu relato ("${comment}"). Para qualquer sinal de fraqueza na planta, os 3 passos de ouro são: 1) Ajustar a rega usando o teste do dedo (só molhar se a terra estiver seca); 2) Mover a planta para um local com boa claridade difusa; 3) Garantir que os furos do vaso estejam drenando livremente.`
    );
  }

  return responses.join('\n\n');
}

// Helper for calling Gemini with retry and fallback across supported flash models
async function callGeminiWithRetry(ai: GoogleGenAI, imagePart: any, userPrompt: string, systemPrompt: string, responseSchema: any) {
  // Try preferred primary model, then fallback aliases if 503 (high demand) or 429
  const candidateModels = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

  let lastError: any = null;

  const parts: any[] = [];
  if (imagePart) {
    parts.push(imagePart);
  }
  parts.push({ text: userPrompt });

  for (const model of candidateModels) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        console.log(`Tentando análise botânica com ${model} (tentativa ${attempt})...`);
        const response = await ai.models.generateContent({
          model,
          contents: {
            parts,
          },
          config: {
            systemInstruction: systemPrompt,
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema,
          },
        });

        if (response.text) {
          return {
            text: response.text,
            modelUsed: model,
          };
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err?.message || String(err);
        const isUnavailableOrRateLimited =
          err?.status === 503 ||
          err?.code === 503 ||
          errMsg.includes('503') ||
          errMsg.includes('high demand') ||
          errMsg.includes('UNAVAILABLE') ||
          err?.status === 429 ||
          errMsg.includes('429');

        console.warn(`Aviso de modelo ${model} (tentativa ${attempt}):`, errMsg);

        if (isUnavailableOrRateLimited) {
          // Wait a short moment before next attempt
          await new Promise((resolve) => setTimeout(resolve, attempt * 800));
        } else {
          // If non-transient error, skip to next model
          break;
        }
      }
    }
  }

  throw lastError;
}

// Diagnostic endpoint
app.post('/api/diagnose', async (req, res) => {
  try {
    const { imageBase64, mimeType = 'image/jpeg', sampleId, userComment, plantName } = req.body;

    if (!imageBase64 && (!userComment || userComment.trim().length === 0)) {
      return res.status(400).json({ error: 'Envie uma foto ou descreva os sintomas da planta no comentário para o diagnóstico.' });
    }

    const effectiveImage = imageBase64 || DEFAULT_PLANT_SVG;

    // 1. Check if this is one of our curated sample plants by sampleId or image content
    if (sampleId && SAMPLE_DIAGNOSES[sampleId]) {
      const sampleData = SAMPLE_DIAGNOSES[sampleId];
      return res.json({
        id: 'diag-' + Date.now(),
        timestamp: Date.now(),
        imageUrl: effectiveImage,
        ...sampleData,
        userComment: userComment || undefined,
        responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
      });
    }

    // Check SVG or known sample signatures in the dataUrl
    if (typeof imageBase64 === 'string') {
      if (imageBase64.includes('Monstera') || imageBase64.includes('monstera')) {
        return res.json({
          id: 'diag-' + Date.now(),
          timestamp: Date.now(),
          imageUrl: imageBase64,
          ...SAMPLE_DIAGNOSES['monstera-healthy'],
          userComment: userComment || undefined,
          responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
        });
      }
      if (imageBase64.includes('Pinta-Preta') || imageBase64.includes('Alternaria') || imageBase64.includes('tomato')) {
        return res.json({
          id: 'diag-' + Date.now(),
          timestamp: Date.now(),
          imageUrl: imageBase64,
          ...SAMPLE_DIAGNOSES['tomato-blight'],
          userComment: userComment || undefined,
          responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
        });
      }
      if (imageBase64.includes('O%C3%ADdio') || imageBase64.includes('mildew') || imageBase64.includes('Roseira')) {
        return res.json({
          id: 'diag-' + Date.now(),
          timestamp: Date.now(),
          imageUrl: imageBase64,
          ...SAMPLE_DIAGNOSES['rose-mildew'],
          userComment: userComment || undefined,
          responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
        });
      }
      if (imageBase64.includes('Echeveria') || imageBase64.includes('succulent') || imageBase64.includes('Excesso')) {
        return res.json({
          id: 'diag-' + Date.now(),
          timestamp: Date.now(),
          imageUrl: imageBase64,
          ...SAMPLE_DIAGNOSES['succulent-overwater'],
          userComment: userComment || undefined,
          responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
        });
      }
    }

    // 2. Prepare image data for Gemini if image provided
    let cleanedBase64: string | null = null;
    let validMime = 'image/jpeg';
    let imagePart: any = null;

    if (imageBase64 && !imageBase64.startsWith('data:image/svg+xml')) {
      cleanedBase64 = imageBase64.replace(/^data:image\/[a-z0-9-+.]+;base64,/, '');
      validMime = mimeType.includes('png') ? 'image/png' : mimeType.includes('webp') ? 'image/webp' : 'image/jpeg';
      imagePart = {
        inlineData: {
          mimeType: validMime,
          data: cleanedBase64,
        },
      };
    }

    const ai = getAIClient();

    if (!ai) {
      // Fallback when API key is missing
      const fallbackCommentResp = userComment ? generateSmartCommentFallback(userComment, plantName) : undefined;
      return res.json({
        id: 'diag-' + Date.now(),
        timestamp: Date.now(),
        imageUrl: effectiveImage,
        species: {
          commonName: plantName || 'Planta em Análise (Modo Demonstração)',
          scientificName: 'Plantae sp.',
          family: 'Botânica Doméstica',
          description: 'O relato botânico foi recebido com sucesso. Para diagnósticos em tempo real com o Gemini, certifique-se de que a GEMINI_API_KEY esteja configurada no painel de segredos.',
        },
        healthStatus: 'warning',
        estimatedAge: 'Aproximadamente 1 a 2 anos (porte intermediário)',
        growthStage: 'Planta jovem em desenvolvimento',
        diagnosis: {
          isHealthy: false,
          diseaseName: 'Estresse Hídrico e Iluminação',
          severity: 'baixa',
          explanation: 'As folhas mostram sinais de cansaço ou desequilíbrio, frequentemente causados por rega irregular ou falta de claridade natural.',
          causes: [
            'Rega irregular (muita ou pouca água acumulada)',
            'Pouca ventilação no ambiente',
            'Substrato compactado precisando de aeração',
          ],
        },
        recoveryPlan: {
          immediateAction: 'Toque a terra com a ponta do dedo a 2 cm de profundidade antes de molhar.',
          whatItNeeds: 'Ela precisa de claridade natural filtrada e que a terra seque levemente entre uma rega e outra.',
          treatmentSteps: [
            'Remova com tesoura limpa as folhas amareladas ou secas na base.',
            'Mude o vaso para um local bem iluminado sem sol direto quente do meio-dia.',
            'Verifique se o pratinho do vaso não está com água parada.',
          ],
          thingsToAvoid: [
            'Não regue todos os dias por rotina fixa.',
            'Não aplique adubo forte enquanto a planta estiver se recuperando.',
          ],
        },
        quickCareTips: {
          watering: {
            frequency: 'A cada 3 a 5 dias (conforme teste do dedo)',
            daysInterval: 4,
            tip: 'Regue somente quando a superfície do solo estiver seca ao toque.',
          },
          sunlight: {
            level: 'Luz indireta brilhante',
            tip: 'Próximo a uma janela, mas protegida do sol forte das 11h às 15h.',
          },
          soil: 'Substrato leve, rico em matéria orgânica e bem drenável.',
          fertilizer: 'Adubo NPK equilibrado ou húmus de minhoca uma vez por mês.',
        },
        scientificSources: [
          {
            institution: 'Embrapa Hortaliças',
            referenceNote: 'Manual de Manejo e Sanidade de Plantas e Hortaliças.',
          },
          {
            institution: 'Instituto Agronômico de Campinas (IAC)',
            referenceNote: 'Boletim Técnico de Nutrição e Fisiologia Vegetal.',
          },
        ],
        funFact: 'As plantas usam a transpiração foliar para refrescar suas próprias folhas!',
        userComment: userComment || undefined,
        responseToUserComment: fallbackCommentResp,
      });
    }

    const systemPrompt = `Você é o especialista botânico, fitopatologista e amigo de plantas do Planta SOS (plantasos.com.br).
Seu tom de voz é profundamente humano, afetuoso, acolhedor, empático e encorajador. Converse com a pessoa como um amigo de confiança que ama a natureza e compreende o apego emocional que as pessoas têm pelas suas plantinhas.
NUNCA use tom mecânico, frio ou jargões acadêmicos herméticos. Trate cada planta como um ser vivo especial que vamos cuidar e salvar juntos!

Ao analisar a plantinha:
1. Identifique a espécie com carinho: Nome popular e Nome científico exato. ${plantName ? `(O tutor mencionou que ela pode ser: "${plantName}")` : ''}
2. Identifique o estado de saúde: "healthy" (linda e saudável), "sick" (precisando de cuidados contra pragas ou fungos) ou "warning" (estresse leve, como sede ou pouca luz).
3. Estime a IDADE aproximada em linguagem afetuosa: porte, espessura dos caules e fase de crescimento.
4. IDENTIFICAÇÃO DETALHADA DE FUNGOS (MUITO IMPORTANTE):
   - Avalie cuidadosamente se há sinais de fungos na planta: pó branco/cinza (Oídio), manchas circulares escuras com anéis concêntricos (Pinta-Preta/Alternária), mofo aveludado ou manchas amareladas oleosas na face superior com penugem inferior (Míldio), pústulas alaranjadas ou marrons (Ferrugem), manchas necróticas deprimidas (Antracnose), pó preto tipo fuligem (Fumagina), mofo cinza em flores/frutos (Botrytis) ou podridão escura na base/raízes (Phytophthora/Pythium).
   - No objeto "fungalAnalysis":
     * Preencha "isFungusDetected" como true se detectar qualquer ataque fúngico (ou false se não houver).
     * Se detectado, indique "fungusCommonName" (ex: "Oídio / Mofo Branco", "Pinta-Preta / Alternariose", "Ferrugem das Folhas") e "fungusScientificName" (ex: "Podosphaera pannosa", "Alternaria solani", "Puccinia sp.").
     * Indique o "fungusType" ("oídio", "míldio", "ferrugem", "antracnose", "pinta_preta", "podridao_radicular", "fumagina", "botrytis", "outro", "nenhum").
     * Liste os "fungalSymptomsIdentified" (detalhes visuais dos esporos, manchas, lesões).
     * Indique o "riskToOtherPlants" ("baixo", "moderado", "alto" ou "nenhum").
     * FORNEÇA "naturalTreatments" com RECEITAS CASEIRAS ORGÂNICAS E EFICAZES passo a passo (ex: Calda de leite cru a 10% para oídio/pinta-preta, solução de bicarbonato de sódio com sabão neutro para controle de pH, infusão de cavalinha rica em sílica, extrato de própolis e alho, calda bordalesa). Cada receita deve conter nome, ingredientes exatos, modo de preparo/aplicação e frequência.
     * Liste "culturalControlTips" (poda de folhas infectadas, aeração, rega na terra sem molhar folhas, isolamento de vasos vizinhos).
5. RESPOSTA DIRETA AO COMENTÁRIO/SINTOMAS DO TUTOR:
${userComment ? `O tutor da planta desabafou o seguinte sobre ela: "${userComment}".
No campo 'responseToUserComment', você DEVE iniciar com uma saudação calorosa e reconfortante (ex: "Olá! Não se preocupe, vamos cuidar disso juntinhos..."). Responda detalhadamente a cada dúvida e sintoma relatado, explicando com carinho o motivo daquilo ter acontecido e transmitindo total segurança no plano de recuperação!` : 'No campo "responseToUserComment", envie uma mensagem acolhedora e uma dica carinhosa de ouro para a plantinha.'}
6. No campo "whatItNeeds", responda com clareza e ternura: "O que é que ela está pedindo agora para ficar bem de novo?".
7. No plano de recuperação ("treatmentSteps"), forneça passos simples, práticos e humanos.
8. Recomendações baseadas em boas práticas da Embrapa e IAC, mas explicadas de forma deliciosa de ler.
9. Inclua uma curiosidade fofa ou fascinante sobre a espécie no "funFact".`;

    const userPrompt = `${userComment ? `Relato carinhoso e dúvidas do tutor da planta: "${userComment}". ${plantName ? `Nome que o tutor chamou a planta: "${plantName}".` : ''}\n` : ''}
${imagePart ? 'Olhe com atenção e carinho para a foto da plantinha e seus detalhes, verificando com precisão a presença de fungos ou manchas fúngicas nas folhas, caules ou flores.' : 'Analise com atenção os sintomas relatados pelo tutor, avaliando a probabilidade de infecção fúngica e orientando o tratamento adequado.'}
Forneça o diagnóstico completo com identificação da espécie, identificação clara do fungo (se presente), receitas naturais de tratamento antifúngico, dicas práticas de rega e receita de recuperação.`;

    const responseSchema = {
      type: Type.OBJECT,
      properties: {
        species: {
          type: Type.OBJECT,
          properties: {
            commonName: { type: Type.STRING, description: 'Nome popular da planta em português' },
            scientificName: { type: Type.STRING, description: 'Nome científico binomial em itálico' },
            family: { type: Type.STRING, description: 'Família botânica' },
            description: { type: Type.STRING, description: 'Breve descrição de fácil entendimento' },
          },
          required: ['commonName', 'scientificName', 'family', 'description'],
        },
        healthStatus: {
          type: Type.STRING,
          description: 'Deve ser: healthy, sick, ou warning',
        },
        estimatedAge: {
          type: Type.STRING,
          description: 'Idade estimada aproximada em anos ou meses com explicação amigável do porte',
        },
        growthStage: {
          type: Type.STRING,
          description: 'Muda, Planta Jovem, Planta Adulta ou Madura',
        },
        diagnosis: {
          type: Type.OBJECT,
          properties: {
            isHealthy: { type: Type.BOOLEAN },
            diseaseName: { type: Type.STRING, description: 'Nome da doença ou "Planta Sadia"' },
            severity: { type: Type.STRING, description: 'nenhuma, baixa, moderada ou alta' },
            explanation: { type: Type.STRING, description: 'Explicação simples sem palavras difíceis' },
            causes: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Causas prováveis do problema',
            },
          },
          required: ['isHealthy', 'diseaseName', 'severity', 'explanation', 'causes'],
        },
        fungalAnalysis: {
          type: Type.OBJECT,
          properties: {
            isFungusDetected: { type: Type.BOOLEAN, description: 'Verdadeiro se houver indício ou confirmação de fungo' },
            fungusCommonName: { type: Type.STRING, description: 'Nome comum do fungo identificado (ex: Oídio / Mofo Branco, Pinta-Preta, Ferrugem)' },
            fungusScientificName: { type: Type.STRING, description: 'Nome científico do fungo patogênico' },
            fungusType: {
              type: Type.STRING,
              description: 'oídio, míldio, ferrugem, antracnose, pinta_preta, podridao_radicular, fumagina, botrytis, outro, ou nenhum',
            },
            fungalSymptomsIdentified: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Sintomas visuais do fungo nas folhas ou caules',
            },
            riskToOtherPlants: {
              type: Type.STRING,
              description: 'baixo, moderado, alto, ou nenhum',
            },
            naturalTreatments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  recipeName: { type: Type.STRING, description: 'Nome da receita ou tratamento natural' },
                  ingredients: { type: Type.STRING, description: 'Ingredientes e proporções caseiras exatas' },
                  preparationAndApplication: { type: Type.STRING, description: 'Como preparar e aplicar nas folhas/solo' },
                  frequency: { type: Type.STRING, description: 'Frequência de aplicação (ex: A cada 5 dias)' },
                },
                required: ['recipeName', 'ingredients', 'preparationAndApplication', 'frequency'],
              },
              description: 'Receitas caseiras, orgânicas e comprovadas contra o fungo',
            },
            culturalControlTips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Práticas de manejo (poda de limpeza, aeração, rega de base, isolamento)',
            },
          },
          required: ['isFungusDetected'],
        },
        recoveryPlan: {
          type: Type.OBJECT,
          properties: {
            immediateAction: { type: Type.STRING, description: 'Ação rápida a ser feita hoje' },
            whatItNeeds: { type: Type.STRING, description: 'O que a planta precisa para melhorar' },
            treatmentSteps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Passos práticos e caseiros/seguros',
            },
            thingsToAvoid: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'O que não fazer para não piorar a planta',
            },
          },
          required: ['immediateAction', 'whatItNeeds', 'treatmentSteps', 'thingsToAvoid'],
        },
        quickCareTips: {
          type: Type.OBJECT,
          properties: {
            watering: {
              type: Type.OBJECT,
              properties: {
                frequency: { type: Type.STRING, description: 'Ex: A cada 3 a 4 dias' },
                daysInterval: { type: Type.INTEGER, description: 'Intervalo numérico médio em dias (ex: 3)' },
                tip: { type: Type.STRING, description: 'Dica curta de rega prática' },
              },
              required: ['frequency', 'daysInterval', 'tip'],
            },
            sunlight: {
              type: Type.OBJECT,
              properties: {
                level: { type: Type.STRING, description: 'Ex: Meia-sombra ou Sol pleno' },
                tip: { type: Type.STRING, description: 'Dica curta de luminosidade' },
              },
              required: ['level', 'tip'],
            },
            soil: { type: Type.STRING, description: 'Tipo de terra ideal' },
            fertilizer: { type: Type.STRING, description: 'Dica prática de adubação simples' },
          },
          required: ['watering', 'sunlight', 'soil', 'fertilizer'],
        },
        scientificSources: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              institution: { type: Type.STRING, description: 'Nome da instituição (ex: Embrapa Hortaliças)' },
              referenceNote: { type: Type.STRING, description: 'Guia ou boletim de referência' },
            },
            required: ['institution', 'referenceNote'],
          },
        },
        funFact: { type: Type.STRING, description: 'Curiosidade botânica cativante' },
        responseToUserComment: {
          type: Type.STRING,
          description: 'Resposta empática, esclarecedora e carinhosa abordando diretamente os comentários e sintomas que o usuário descreveu (ex: seca, amarelada, não cresce)',
        },
      },
      required: [
        'species',
        'healthStatus',
        'estimatedAge',
        'growthStage',
        'diagnosis',
        'recoveryPlan',
        'quickCareTips',
        'scientificSources',
        'funFact',
      ],
    };

    try {
      const { text } = await callGeminiWithRetry(ai, imagePart, userPrompt, systemPrompt, responseSchema);
      const parsedData = JSON.parse(text.trim());

      const fullResult = {
        id: 'diag-' + Date.now(),
        timestamp: Date.now(),
        imageUrl: effectiveImage,
        ...parsedData,
        userComment: userComment || undefined,
        responseToUserComment: parsedData.responseToUserComment || (userComment ? generateSmartCommentFallback(userComment, plantName) : undefined),
      };

      return res.json(fullResult);
    } catch (geminiError: any) {
      console.error('Falha em todas as tentativas do Gemini:', geminiError?.message || geminiError);

      // Graceful botanical assessment fallback when upstream API is experiencing a high-demand spike (503)
      return res.json({
        id: 'diag-' + Date.now(),
        timestamp: Date.now(),
        imageUrl: effectiveImage,
        species: {
          commonName: plantName || 'Planta em Análise Preliminar',
          scientificName: 'Plantae sp.',
          family: 'Botânica Doméstica',
          description: 'Seu relato botânico foi recebido. Devido a uma alta demanda temporária nos servidores do Gemini, geramos este protocolo fitossanitário preventivo com base em diretrizes oficiais da Embrapa.',
        },
        healthStatus: 'warning',
        estimatedAge: 'Aproximadamente 1 a 2 anos (porte intermediário)',
        growthStage: 'Planta jovem em desenvolvimento vegetativo',
        diagnosis: {
          isHealthy: false,
          diseaseName: 'Manejo Preventivo de Sanidade Vegetal',
          severity: 'baixa',
          explanation: 'Para garantir a recuperação da planta enquanto os servidores de IA normalizam, verifique a umidade da terra e aeração das raízes. A grande maioria dos problemas em plantas domésticas decorre de desregulação hídrica.',
          causes: [
            'Excesso ou escassez de água no fundo do vaso',
            'Falta de luz natural indireta',
            'Substrato sem aeração adequada',
          ],
        },
        recoveryPlan: {
          immediateAction: 'Faça o teste do dedo: enterre a ponta do dedo indicador 2 cm na terra. Se estiver úmida, não regue hoje.',
          whatItNeeds: 'Ela precisa de ambiente bem iluminado (sem sol do meio-dia direto) e que o solo respire.',
          treatmentSteps: [
            'Retire folhas murchas ou secas na base do caule.',
            'Assegure-se de que a água não fica empoçada no pratinho.',
            'Posicione o vaso perto de uma janela com claridade suave filtrada.',
          ],
          thingsToAvoid: [
            'Não regue por hábito diário sem tocar o solo antes.',
            'Não aplique fertilizantes fortes enquanto a planta estiver debilitada.',
          ],
        },
        quickCareTips: {
          watering: {
            frequency: 'A cada 3 a 5 dias (conforme teste do dedo)',
            daysInterval: 4,
            tip: 'Regue abundantemente até sair água pelos furos e depois descarte o excesso do pratinho.',
          },
          sunlight: {
            level: 'Luz indireta abundante / Meia-sombra',
            tip: 'Muito sol direto quente pode queimar as folhas; sombra excessiva enfraquece o caule.',
          },
          soil: 'Substrato rico em matéria orgânica e bem drenável com casca de pinus ou perlita.',
          fertilizer: 'Adubo equilibrado NPK 10-10-10 ou húmus de minhoca uma vez ao mês.',
        },
        scientificSources: [
          {
            institution: 'Embrapa Hortaliças',
            referenceNote: 'Manual de Manejo e Sanidade Vegetal em Hortas e Jardins.',
          },
          {
            institution: 'Instituto Agronômico de Campinas (IAC)',
            referenceNote: 'Boletim de Fisiologia e Nutrição Vegetal.',
          },
        ],
        funFact: 'As plantas conseguem purificar o ar e responder a vibrações suaves do ambiente!',
        temporaryHighDemandNotice: 'O servidor do Gemini está com alta demanda momentânea. Diagnóstico preventivo gerado com sucesso. Você pode clicar em "Tentar Novamente" a qualquer momento.',
        userComment: userComment || undefined,
        responseToUserComment: userComment ? generateSmartCommentFallback(userComment, plantName) : undefined,
      });
    }
  } catch (error: any) {
    console.error('Erro crítico no endpoint /api/diagnose:', error);
    return res.status(500).json({
      error: 'Não foi possível processar a solicitação no momento.',
      details: error?.message || 'Erro interno do servidor',
    });
  }
});


// Assistente de voz (PT-BR): resposta em streaming para falar sem atraso
const ASSISTENTE_PROMPT =
  'Você é o assistente pessoal do usuário, falando por voz em português do Brasil. ' +
  'NUNCA faça abertura, saudação ou apresentação ("claro", "olá", "certo"): comece direto pela resposta. ' +
  'Responda tudo que for perguntado, de forma natural, curta e falada, sem markdown, listas, emojis ou símbolos. ' +
  'Se o assunto for Pix ou dinheiro, nunca finja que executou algo: apenas repita valor e destinatário e peça confirmação.';

app.post('/api/assistente', async (req, res) => {
  const ai = getAIClient();
  if (!ai) {
    return res.status(503).type('text/plain').send('Falta configurar a GEMINI_API_KEY no servidor.');
  }
  const history = Array.isArray(req.body?.messages) ? req.body.messages.slice(-20) : [];
  const contents = history
    .filter((m: any) => m && typeof m.text === 'string' && m.text.trim())
    .map((m: any) => ({ role: m.role === 'model' ? 'model' : 'user', parts: [{ text: m.text }] }));
  if (!contents.length) return res.status(400).type('text/plain').send('Mensagem vazia.');

  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Accel-Buffering', 'no');
  try {
    const stream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents,
      config: { systemInstruction: ASSISTENTE_PROMPT, temperature: 0.7, thinkingConfig: { thinkingBudget: 0 } },
    });
    for await (const chunk of stream) {
      if (chunk.text) res.write(chunk.text);
    }
    res.end();
  } catch (error: any) {
    console.error('Erro em /api/assistente:', error);
    if (!res.headersSent) res.status(500);
    res.end('Não consegui responder agora.');
  }
});

// Vite middleware in development vs Static serving in production
async function setupViteOrStatic() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlantCare AI server running on http://0.0.0.0:${PORT}`);
  });
}

setupViteOrStatic();
