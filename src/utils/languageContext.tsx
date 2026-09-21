import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'pt' | 'en' | 'es' | 'fr' | 'de' | 'it';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'pt', name: 'Português', nativeName: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en', name: 'English', nativeName: 'English (US)', flag: '🇺🇸' },
  { code: 'es', name: 'Español', nativeName: 'Español', flag: '🇪🇸' },
  { code: 'fr', name: 'Français', nativeName: 'Français', flag: '🇫🇷' },
  { code: 'de', name: 'Deutsch', nativeName: 'Deutsch', flag: '🇩🇪' },
  { code: 'it', name: 'Italiano', nativeName: 'Italiano', flag: '🇮🇹' },
];

export interface Translations {
  // Navigation & General
  appTitle: string;
  appSubtitle: string;
  navDiagnose: string;
  navNewDiagnosis: string;
  navGarden: string;
  navPhotoGuide: string;
  navWhatAppDoes: string;
  navFeaturesShort: string;
  navLogin: string;
  navPlanPro: string;
  navPlanDefault: string;
  
  // App Intro
  introBadge: string;
  introHeroTitle: string;
  introHeroSubtitle: string;
  introCta: string;
  introFeature1Title: string;
  introFeature1Desc: string;
  introFeature2Title: string;
  introFeature2Desc: string;
  introFeature3Title: string;
  introFeature3Desc: string;
  introFeature4Title: string;
  introFeature4Desc: string;
  introFeature5Title: string;
  introFeature5Desc: string;
  introFeature6Title: string;
  introFeature6Desc: string;
  
  // Scanner
  scannerHeroTitle: string;
  scannerHeroSubtitle: string;
  tabPhoto: string;
  tabCamera: string;
  tabComments: string;
  tabSamples: string;
  dropPhotoText: string;
  dropPhotoSubtext: string;
  selectPhotoButton: string;
  takePhotoButton: string;
  symptomsPrompt: string;
  symptomsPlaceholder: string;
  plantNameOptional: string;
  plantNamePlaceholder: string;
  selectSymptomsHelp: string;
  btnDiagnoseNow: string;
  btnAnalyzing: string;
  clearImage: string;
  
  // Diagnosis Results
  diagHealthyTitle: string;
  diagWarningTitle: string;
  diagSickTitle: string;
  diagAgeEstimated: string;
  diagStage: string;
  diagFamily: string;
  diagImmediateAction: string;
  diagWhatItNeeds: string;
  diagFungusDetected: string;
  diagNoFungus: string;
  diagNaturalTreatments: string;
  diagCulturalTips: string;
  diagTreatmentSteps: string;
  diagAvoid: string;
  diagWatering: string;
  diagSunlight: string;
  diagSoil: string;
  diagFertilizer: string;
  diagScientificSources: string;
  diagCuriosity: string;
  diagAddToGarden: string;
  diagInGarden: string;
  diagExportReport: string;
  diagNewTest: string;
  diagCopyText: string;
  diagCopied: string;
  diagShareWhatsapp: string;
  
  // Garden
  gardenTitle: string;
  gardenSubtitle: string;
  gardenAddFirst: string;
  gardenWaterNow: string;
  gardenWateredToday: string;
  gardenNextWatering: string;
  gardenEveryXDays: string;
  gardenStatusHealthy: string;
  gardenStatusWarning: string;
  gardenStatusSick: string;
  gardenViewEvolution: string;
  gardenShoppingList: string;
  gardenSeasonalAdvice: string;
  gardenRemove: string;
  gardenAddPlant: string;
  gardenEmptyTitle: string;
  gardenEmptyDesc: string;
  gardenEmptyButton: string;
  
  // Photo Guide Modal
  guideTitle: string;
  guideClose: string;
  guideGotIt: string;
  
  // Paywall & Login
  paywallTitle: string;
  paywallSubtitle: string;
  paywallTrialBtn: string;
  paywallInstantPix: string;
  paywallCard: string;
  paywallSafePayment: string;
  loginTitle: string;
  loginEmailPlaceholder: string;
  loginPasswordPlaceholder: string;
  loginButton: string;
  loginSignUpPrompt: string;
  loginAlreadyHaveAccount: string;
}

const TRANSLATIONS: Record<Language, Translations> = {
  pt: {
    appTitle: 'Planta SOS',
    appSubtitle: 'Diagnóstico botânico afetuoso e inteligente',
    navDiagnose: 'Diagnosticar',
    navNewDiagnosis: 'Novo Diagnóstico',
    navGarden: 'Meu Jardim',
    navPhotoGuide: 'Guia de Fotos',
    navWhatAppDoes: 'O que o App faz',
    navFeaturesShort: 'Recursos',
    navLogin: 'Entrar',
    navPlanPro: 'Pro Ativo (R$ 14,99)',
    navPlanDefault: 'Plano R$ 14,99',
    
    introBadge: 'Guia Oficial • Conheça antes de começar',
    introHeroTitle: 'Tudo o que o Planta SOS faz por você e suas plantas',
    introHeroSubtitle: 'Diagnóstico botânico inteligente por foto ou sintomas, receitas caseiras sem veneno, idade estimada e lembretes carinhosos de rega.',
    introCta: 'Avançar para Acesso (R$ 14,99)',
    introFeature1Title: 'Identificação Botânica por Foto',
    introFeature1Desc: 'Tire uma foto na hora ou envie da galeria. O app identifica o nome popular, nome científico, família e estima a idade aproximada e a fase de desenvolvimento.',
    introFeature2Title: 'Detecção de Fungos & Pragas',
    introFeature2Desc: 'Descubra exatamente qual fungo está atacando as folhas (Oídio, Pinta-Preta, Míldio, Ferrugem, etc.), o nível de contágio e sinais visuais.',
    introFeature3Title: 'Receitas Caseiras & Naturais',
    introFeature3Desc: 'Aprenda tratamentos caseiros orgânicos passo a passo (calda de leite a 10%, solução de bicarbonato, extrato de alho) com medidas e horários seguros.',
    introFeature4Title: 'Acolhimento & O Que Ela Precisa',
    introFeature4Desc: 'Relate os sintomas da planta com suas próprias palavras. O app responde carinhosamente com uma ação imediata para hoje e o que ela necessita para se recuperar.',
    introFeature5Title: 'Meu Jardim & Lembretes de Rega',
    introFeature5Desc: 'Guarde suas plantas no jardim virtual com cronômetro de rega calculado para cada espécie, alerta sonoro, botão "Regar agora" e comparador de evolução.',
    introFeature6Title: 'Laudo Botânico para Download',
    introFeature6Desc: 'Exporte o relatório completo do diagnóstico e as receitas em formato de texto para salvar no celular, imprimir ou mandar pelo WhatsApp para amigos.',
    
    scannerHeroTitle: 'Como está a sua plantinha hoje?',
    scannerHeroSubtitle: 'Envie uma foto de perto da folha ou conte com suas palavras os sintomas para receber um plano de cuidados sob medida.',
    tabPhoto: 'Enviar Foto',
    tabCamera: 'Tirar Foto',
    tabComments: 'Descrever Sintomas',
    tabSamples: 'Plantas de Exemplo',
    dropPhotoText: 'Clique ou arraste a foto da sua planta aqui',
    dropPhotoSubtext: 'Formatos JPG, PNG ou WebP bem iluminados',
    selectPhotoButton: 'Escolher Foto do Aparelho',
    takePhotoButton: 'Abrir Câmera',
    symptomsPrompt: 'Descreva o que está acontecendo com a plantinha:',
    symptomsPlaceholder: 'Ex: As folhas de baixo estão ficando amarelas e notei umas manchinhas marrons com pó branco...',
    plantNameOptional: 'Nome ou apelido da planta (opcional)',
    plantNamePlaceholder: 'Ex: Minha Samambaia da sala, Costela-de-Adão...',
    selectSymptomsHelp: 'Selecione os sintomas comuns:',
    btnDiagnoseNow: 'Diagnosticar Plantinha Agora',
    btnAnalyzing: 'Analisando e cuidando com carinho...',
    clearImage: 'Remover e trocar foto',
    
    diagHealthyTitle: 'Planta Saudável e Cheia de Vida!',
    diagWarningTitle: 'Atenção aos Primeiros Sinais de Estresse',
    diagSickTitle: 'Precisa de Cuidados Especiais e Tratamento',
    diagAgeEstimated: 'Idade Estimada',
    diagStage: 'Fase de Crescimento',
    diagFamily: 'Família Botânica',
    diagImmediateAction: 'Ação Imediata para Hoje',
    diagWhatItNeeds: 'O Que Ela Está Pedindo Agora',
    diagFungusDetected: 'Ataque Fúngico Detectado',
    diagNoFungus: 'Nenhum fungo visível detectado',
    diagNaturalTreatments: 'Receitas Naturais & Caseiras de Tratamento',
    diagCulturalTips: 'Boas Práticas de Manejo & Poda',
    diagTreatmentSteps: 'Passo a Passo de Recuperação',
    diagAvoid: 'O Que Evitar Para Não Piorar',
    diagWatering: 'Frequência de Rega',
    diagSunlight: 'Luz Ideal',
    diagSoil: 'Solo & Substrato',
    diagFertilizer: 'Dica de Adubação',
    diagScientificSources: 'Fontes Científicas de Referência',
    diagCuriosity: 'Curiosidade Botânica',
    diagAddToGarden: 'Salvar no Meu Jardim',
    diagInGarden: 'Já está no seu Jardim ✓',
    diagExportReport: 'Baixar Relatório / WhatsApp',
    diagNewTest: 'Novo Diagnóstico',
    diagCopyText: 'Copiar Relatório Completo',
    diagCopied: 'Copiado com Sucesso!',
    diagShareWhatsapp: 'Enviar no WhatsApp',
    
    gardenTitle: 'Meu Jardim Verde',
    gardenSubtitle: 'Acompanhe a rega, adubação e o crescimento de cada uma das suas companheiras verdes.',
    gardenAddFirst: 'Diagnosticar e Adicionar Planta',
    gardenWaterNow: 'Regar Agora 💧',
    gardenWateredToday: 'Regada hoje! 🌿',
    gardenNextWatering: 'Próxima rega em:',
    gardenEveryXDays: 'Regar a cada',
    gardenStatusHealthy: 'Saudável',
    gardenStatusWarning: 'Em Recuperação',
    gardenStatusSick: 'Necessita Cuidados',
    gardenViewEvolution: 'Ver Evolução de Fotos',
    gardenShoppingList: 'Lista de Compras do Jardim',
    gardenSeasonalAdvice: 'Cuidados da Estação',
    gardenRemove: 'Remover do jardim',
    gardenAddPlant: 'Diagnosticar Nova Planta',
    gardenEmptyTitle: 'Seu jardim ainda está vazio',
    gardenEmptyDesc: 'Tire uma foto de uma das suas plantas ou use um exemplo para adicioná-la aqui e receber lembretes de rega automáticos e orientações de estação.',
    gardenEmptyButton: 'Tirar Foto Agora',
    guideTitle: 'Dicas do Planta SOS para uma Boa Foto',
    guideClose: 'Fechar guia',
    guideGotIt: 'Entendi, vamos tirar uma foto!',
    
    paywallTitle: 'Acesso Completo ao Planta SOS',
    paywallSubtitle: 'Salve suas plantas com diagnósticos ilimitados, receitas naturais comprovadas e lembretes de rega.',
    paywallTrialBtn: 'Começar Teste de 7 Dias Grátis',
    paywallInstantPix: 'Pagar com PIX Imediato (R$ 14,99)',
    paywallCard: 'Pagar com Cartão de Crédito',
    paywallSafePayment: 'Ambiente 100% Seguro & Protegido',
    loginTitle: 'Acesse sua Conta',
    loginEmailPlaceholder: 'Seu e-mail cadastrado',
    loginPasswordPlaceholder: 'Sua senha',
    loginButton: 'Entrar na Conta',
    loginSignUpPrompt: 'Não tem uma conta ainda? Cadastre-se',
    loginAlreadyHaveAccount: 'Já possui cadastro? Faça login',
  },
  en: {
    appTitle: 'Plant SOS',
    appSubtitle: 'Affectionate and smart botanical diagnosis',
    navDiagnose: 'Diagnose',
    navNewDiagnosis: 'New Diagnosis',
    navGarden: 'My Garden',
    navPhotoGuide: 'Photo Guide',
    navWhatAppDoes: 'What App Does',
    navFeaturesShort: 'Features',
    navLogin: 'Log In',
    navPlanPro: 'Pro Active ($14.99)',
    navPlanDefault: 'Plan $14.99',
    
    introBadge: 'Official Guide • Discover before you start',
    introHeroTitle: 'Everything Plant SOS does for you and your plants',
    introHeroSubtitle: 'Smart botanical diagnosis by photo or symptoms, organic homemade remedies, estimated plant age, and caring watering reminders.',
    introCta: 'Proceed to Access ($14.99)',
    introFeature1Title: 'Botanical Identification by Photo',
    introFeature1Desc: 'Snap a live photo or upload from gallery. The app identifies common name, scientific name, family, estimated age, and developmental stage.',
    introFeature2Title: 'Fungi & Pest Detection',
    introFeature2Desc: 'Find out exactly which fungus is attacking the foliage (Powdery Mildew, Early Blight, Downy Mildew, Rust, etc.), contagious level, and symptoms.',
    introFeature3Title: 'Homemade & Natural Remedies',
    introFeature3Desc: 'Learn step-by-step organic remedies (10% milk spray, baking soda mix, garlic extract) with accurate dosages and safe application hours.',
    introFeature4Title: 'Caring Feedback & What It Needs',
    introFeature4Desc: 'Describe plant symptoms in your own words. The app responds warmly with immediate actions for today and exactly what it needs to thrive.',
    introFeature5Title: 'My Garden & Watering Reminders',
    introFeature5Desc: 'Save plants in your virtual garden with calculated watering schedules per species, audio chimes, "Water Now" button, and photo evolution timeline.',
    introFeature6Title: 'Botanical Report for Download',
    introFeature6Desc: 'Export the complete diagnostic report and organic remedies as text to save on your phone, print, or share with friends on WhatsApp.',
    
    scannerHeroTitle: 'How is your plant feeling today?',
    scannerHeroSubtitle: 'Upload a close-up photo of the leaf or describe its symptoms in your own words to receive a tailored plant-care plan.',
    tabPhoto: 'Upload Photo',
    tabCamera: 'Take Photo',
    tabComments: 'Describe Symptoms',
    tabSamples: 'Sample Plants',
    dropPhotoText: 'Click or drop your plant photo here',
    dropPhotoSubtext: 'JPG, PNG or WebP with good lighting',
    selectPhotoButton: 'Select Photo from Device',
    takePhotoButton: 'Open Camera',
    symptomsPrompt: 'Describe what is happening with your plant:',
    symptomsPlaceholder: 'E.g.: Bottom leaves are turning yellow with brown spots and some white powdery coating...',
    plantNameOptional: 'Plant name or nickname (optional)',
    plantNamePlaceholder: 'E.g.: Living room Monstera, My Fern...',
    selectSymptomsHelp: 'Select common symptoms:',
    btnDiagnoseNow: 'Diagnose Plant Now',
    btnAnalyzing: 'Analyzing and caring with love...',
    clearImage: 'Remove and change photo',
    
    diagHealthyTitle: 'Healthy and Thriving Plant!',
    diagWarningTitle: 'Watch for Early Signs of Stress',
    diagSickTitle: 'Needs Special Care & Immediate Treatment',
    diagAgeEstimated: 'Estimated Age',
    diagStage: 'Growth Stage',
    diagFamily: 'Botanical Family',
    diagImmediateAction: 'Immediate Action for Today',
    diagWhatItNeeds: 'What It Is Asking For Now',
    diagFungusDetected: 'Fungal Attack Detected',
    diagNoFungus: 'No visible fungus detected',
    diagNaturalTreatments: 'Natural & Homemade Treatment Recipes',
    diagCulturalTips: 'Good Practices, Pruning & Airflow',
    diagTreatmentSteps: 'Step-by-Step Recovery Plan',
    diagAvoid: 'Things to Avoid to Prevent Worsening',
    diagWatering: 'Watering Frequency',
    diagSunlight: 'Ideal Light',
    diagSoil: 'Soil & Substrate',
    diagFertilizer: 'Fertilizer Advice',
    diagScientificSources: 'Scientific Reference Sources',
    diagCuriosity: 'Botanical Fun Fact',
    diagAddToGarden: 'Save to My Garden',
    diagInGarden: 'Already in Your Garden ✓',
    diagExportReport: 'Download Report / WhatsApp',
    diagNewTest: 'New Diagnosis',
    diagCopyText: 'Copy Full Report',
    diagCopied: 'Copied Successfully!',
    diagShareWhatsapp: 'Share via WhatsApp',
    
    gardenTitle: 'My Green Garden',
    gardenSubtitle: 'Keep track of watering, fertilization, and growth of each of your green companions.',
    gardenAddFirst: 'Diagnose and Add Plant',
    gardenWaterNow: 'Water Now 💧',
    gardenWateredToday: 'Watered today! 🌿',
    gardenNextWatering: 'Next watering in:',
    gardenEveryXDays: 'Water every',
    gardenStatusHealthy: 'Healthy',
    gardenStatusWarning: 'Recovering',
    gardenStatusSick: 'Needs Attention',
    gardenViewEvolution: 'View Photo Evolution',
    gardenShoppingList: 'Garden Shopping List',
    gardenSeasonalAdvice: 'Seasonal Care Tips',
    gardenRemove: 'Remove from garden',
    gardenAddPlant: 'Diagnose New Plant',
    gardenEmptyTitle: 'Your garden is still empty',
    gardenEmptyDesc: 'Take a photo of one of your plants or use an example to add it here and get automatic watering reminders and seasonal advice.',
    gardenEmptyButton: 'Take Photo Now',
    guideTitle: 'Plant SOS Tips for a Clear Photo',
    guideClose: 'Close guide',
    guideGotIt: 'Got it, let’s take a photo!',
    
    paywallTitle: 'Complete Access to Plant SOS',
    paywallSubtitle: 'Save your plants with unlimited diagnoses, proven natural remedies, and watering reminders.',
    paywallTrialBtn: 'Start 7-Day Free Trial',
    paywallInstantPix: 'Instant Pay (Pix / Bank)',
    paywallCard: 'Pay with Credit Card',
    paywallSafePayment: '100% Safe & Encrypted Checkout',
    loginTitle: 'Access Your Account',
    loginEmailPlaceholder: 'Your registered email',
    loginPasswordPlaceholder: 'Your password',
    loginButton: 'Sign In to Account',
    loginSignUpPrompt: "Don't have an account yet? Register",
    loginAlreadyHaveAccount: 'Already registered? Sign in',
  },
  es: {
    appTitle: 'Planta SOS',
    appSubtitle: 'Diagnóstico botánico afectuoso e inteligente',
    navDiagnose: 'Diagnosticar',
    navNewDiagnosis: 'Nuevo Diagnóstico',
    navGarden: 'Mi Jardín',
    navPhotoGuide: 'Guía de Fotos',
    navWhatAppDoes: 'Qué hace la App',
    navFeaturesShort: 'Funciones',
    navLogin: 'Entrar',
    navPlanPro: 'Pro Activo (14,99 €/R$)',
    navPlanDefault: 'Plan 14,99 €/R$',
    
    introBadge: 'Guía Oficial • Conoce antes de comenzar',
    introHeroTitle: 'Todo lo que Planta SOS hace por ti y tus plantas',
    introHeroSubtitle: 'Diagnóstico botánico inteligente por foto o síntomas, remedios caseros sin tóxicos, edad estimada y recordatorios de riego.',
    introCta: 'Avanzar al Acceso',
    introFeature1Title: 'Identificación Botánica por Foto',
    introFeature1Desc: 'Toma una foto al instante o sube de tu galería. La app identifica nombre común, científico, familia y estima edad y etapa de desarrollo.',
    introFeature2Title: 'Detección de Hongos y Plagas',
    introFeature2Desc: 'Descubre con exactitud qué hongo ataca las hojas (Oídio, Alternaria, Mildiu, Roya, etc.), nivel de contagio y señales visuales.',
    introFeature3Title: 'Recetas Caseras y Naturales',
    introFeature3Desc: 'Aprende tratamientos caseros paso a paso (leche al 10%, bicarbonato, extracto de ajo) con medidas exactas y horarios seguros.',
    introFeature4Title: 'Empatía y Qué Necesita',
    introFeature4Desc: 'Describe los síntomas con tus propias palabras. La app responde con cariño con una acción inmediata para hoy y qué necesita.',
    introFeature5Title: 'Mi Jardín y Recordatorios de Riego',
    introFeature5Desc: 'Guarda tus plantas con cronómetro de riego calculado para cada especie, sonido de aviso, botón "Regar ahora" y comparador de evolución.',
    introFeature6Title: 'Informe Botánico Descargable',
    introFeature6Desc: 'Exporta el diagnóstico completo y las recetas en texto para guardar en tu móvil, imprimir o compartir por WhatsApp.',
    
    scannerHeroTitle: '¿Cómo está tu plantita hoy?',
    scannerHeroSubtitle: 'Envía una foto de cerca de la hoja o describe sus síntomas para recibir un plan de cuidados a tu medida.',
    tabPhoto: 'Subir Foto',
    tabCamera: 'Tomar Foto',
    tabComments: 'Describir Síntomas',
    tabSamples: 'Plantas de Ejemplo',
    dropPhotoText: 'Haz clic o arrastra la foto de tu planta aquí',
    dropPhotoSubtext: 'Formatos JPG, PNG o WebP bien iluminados',
    selectPhotoButton: 'Seleccionar Foto del Dispositivo',
    takePhotoButton: 'Abrir Cámara',
    symptomsPrompt: 'Describe qué le está pasando a la plantita:',
    symptomsPlaceholder: 'Ej: Las hojas inferiores se están poniendo amarillas y veo manchas marrones con polvo blanco...',
    plantNameOptional: 'Nombre o apodo de la planta (opcional)',
    plantNamePlaceholder: 'Ej: Mi Costilla de Adán, Helecho del salón...',
    selectSymptomsHelp: 'Selecciona los síntomas comunes:',
    btnDiagnoseNow: 'Diagnosticar Plantita Ahora',
    btnAnalyzing: 'Analizando y cuidando con amor...',
    clearImage: 'Quitar y cambiar foto',
    
    diagHealthyTitle: '¡Planta Sana y Llena de Vida!',
    diagWarningTitle: 'Atención a los Primeros Signos de Estrés',
    diagSickTitle: 'Necesita Cuidados Especiales y Tratamiento',
    diagAgeEstimated: 'Edad Estimada',
    diagStage: 'Etapa de Crecimiento',
    diagFamily: 'Familia Botánica',
    diagImmediateAction: 'Acción Inmediata para Hoy',
    diagWhatItNeeds: 'Lo Que Está Pidiendo Ahora',
    diagFungusDetected: 'Ataque de Hongos Detectado',
    diagNoFungus: 'Ningún hongo visible detectado',
    diagNaturalTreatments: 'Tratamientos Caseros y Orgánicos',
    diagCulturalTips: 'Buenas Prácticas de Poda y Manejo',
    diagTreatmentSteps: 'Paso a Paso de Recuperación',
    diagAvoid: 'Qué Evitar Para No Empeorar',
    diagWatering: 'Frecuencia de Riego',
    diagSunlight: 'Luz Ideal',
    diagSoil: 'Suelo y Sustrato',
    diagFertilizer: 'Consejo de Abono',
    diagScientificSources: 'Fuentes Científicas de Referencia',
    diagCuriosity: 'Curiosidad Botánica',
    diagAddToGarden: 'Guardar en Mi Jardín',
    diagInGarden: 'Ya está en tu Jardín ✓',
    diagExportReport: 'Descargar Informe / WhatsApp',
    diagNewTest: 'Nuevo Diagnóstico',
    diagCopyText: 'Copiar Informe Completo',
    diagCopied: '¡Copiado con Éxito!',
    diagShareWhatsapp: 'Compartir en WhatsApp',
    
    gardenTitle: 'Mi Jardín Verde',
    gardenSubtitle: 'Sigue el riego, abono y crecimiento de cada una de tus compañeras verdes.',
    gardenAddFirst: 'Diagnosticar y Agregar Planta',
    gardenWaterNow: 'Regar Ahora 💧',
    gardenWateredToday: '¡Regada hoy! 🌿',
    gardenNextWatering: 'Próximo riego en:',
    gardenEveryXDays: 'Regar cada',
    gardenStatusHealthy: 'Sana',
    gardenStatusWarning: 'En Recuperación',
    gardenStatusSick: 'Necesita Cuidados',
    gardenViewEvolution: 'Ver Evolución de Fotos',
    gardenShoppingList: 'Lista de Compras del Jardín',
    gardenSeasonalAdvice: 'Cuidados de la Estación',
    gardenRemove: 'Eliminar del jardín',
    gardenAddPlant: 'Diagnosticar Nueva Planta',
    gardenEmptyTitle: 'Tu jardín aún está vacío',
    gardenEmptyDesc: 'Toma una foto de una de tus plantas o usa un ejemplo para agregarla aquí y recibir recordatorios automáticos de riego.',
    gardenEmptyButton: 'Tomar Foto Ahora',
    guideTitle: 'Consejos de Planta SOS para una Buena Foto',
    guideClose: 'Cerrar guía',
    guideGotIt: '¡Entendido, vamos a hacer una foto!',
    
    paywallTitle: 'Acceso Completo a Planta SOS',
    paywallSubtitle: 'Salva tus plantas con diagnósticos ilimitados, recetas naturales y avisos de riego.',
    paywallTrialBtn: 'Comenzar Prueba Gratuita de 7 Días',
    paywallInstantPix: 'Pago Directo',
    paywallCard: 'Pagar con Tarjeta de Crédito',
    paywallSafePayment: 'Entorno 100% Seguro y Encriptado',
    loginTitle: 'Accede a tu Cuenta',
    loginEmailPlaceholder: 'Tu correo electrónico registrado',
    loginPasswordPlaceholder: 'Tu contraseña',
    loginButton: 'Iniciar Sesión',
    loginSignUpPrompt: '¿No tienes cuenta todavía? Regístrate',
    loginAlreadyHaveAccount: '¿Ya estás registrado? Inicia sesión',
  },
  fr: {
    appTitle: 'Plante SOS',
    appSubtitle: 'Diagnostic botanique bienveillant et intelligent',
    navDiagnose: 'Diagnostiquer',
    navNewDiagnosis: 'Nouveau Diagnostic',
    navGarden: 'Mon Jardin',
    navPhotoGuide: 'Guide Photo',
    navWhatAppDoes: 'Fonctionnalités',
    navFeaturesShort: 'Options',
    navLogin: 'Connexion',
    navPlanPro: 'Pro Actif',
    navPlanDefault: 'Forfait 14,99',
    
    introBadge: 'Guide Officiel • Découvrez avant de commencer',
    introHeroTitle: 'Tout ce que Plante SOS fait pour vous et vos plantes',
    introHeroSubtitle: 'Diagnostic botanique intelligent par photo ou symptômes, recettes maison sans produits chimiques, âge estimé et rappels d’arrosage.',
    introCta: 'Accéder à l’Application',
    introFeature1Title: 'Identification Botanique par Photo',
    introFeature1Desc: 'Prenez une photo ou importez-en une. L’app identifie le nom commun, le nom scientifique, la famille et estime l’âge approximatif.',
    introFeature2Title: 'Détection des Champignons & Nuisibles',
    introFeature2Desc: 'Découvrez avec précision quel champignon attaque les feuilles (Oïdium, Mildiou, Rouille, etc.), son niveau de contagion et ses symptômes.',
    introFeature3Title: 'Recettes Naturelles & Maison',
    introFeature3Desc: 'Apprenez des traitements biologiques étape par étape (pulvérisation de lait à 10%, bicarbonate, extrait d’ail) avec dosages précis.',
    introFeature4Title: 'Conseils Bienveillants & Besoins',
    introFeature4Desc: 'Décrivez les symptômes avec vos propres mots. L’application répond avec douceur par une action immédiate pour aujourd’hui.',
    introFeature5Title: 'Mon Jardin & Rappels d’Arrosage',
    introFeature5Desc: 'Enregistrez vos plantes avec un calendrier d’arrosage calculé pour chaque espèce, alertes sonores et comparateur de photos avant/après.',
    introFeature6Title: 'Rapport Botanique Téléchargeable',
    introFeature6Desc: 'Exportez le bilan complet et les recettes en format texte pour l’enregistrer, l’imprimer ou le partager sur WhatsApp.',
    
    scannerHeroTitle: 'Comment va votre plante aujourd’hui ?',
    scannerHeroSubtitle: 'Envoyez une photo nette d’une feuille ou décrivez ses symptômes pour recevoir un plan de soins sur mesure.',
    tabPhoto: 'Envoyer Photo',
    tabCamera: 'Prendre Photo',
    tabComments: 'Décrire Symptômes',
    tabSamples: 'Plantes Exemples',
    dropPhotoText: 'Cliquez ou glissez la photo de votre plante ici',
    dropPhotoSubtext: 'Formats JPG, PNG ou WebP bien éclairés',
    selectPhotoButton: 'Sélectionner une Photo',
    takePhotoButton: 'Ouvrir l’Appareil Photo',
    symptomsPrompt: 'Décrivez ce qui arrive à votre plante :',
    symptomsPlaceholder: 'Ex : Les feuilles du bas jaunissent et j’ai remarqué des taches brunes avec un léger duvet blanc...',
    plantNameOptional: 'Nom ou surnom de la plante (optionnel)',
    plantNamePlaceholder: 'Ex : Mon Monstera du salon, ma fougère...',
    selectSymptomsHelp: 'Sélectionnez les symptômes fréquents :',
    btnDiagnoseNow: 'Diagnostiquer la Plante',
    btnAnalyzing: 'Analyse et soins bienveillants en cours...',
    clearImage: 'Supprimer et changer la photo',
    
    diagHealthyTitle: 'Plante Vigoureuse et en Pleine Santé !',
    diagWarningTitle: 'Attention aux Premiers Signes de Stress',
    diagSickTitle: 'Nécessite des Soins Spéciaux et un Traitement',
    diagAgeEstimated: 'Âge Estimé',
    diagStage: 'Stade de Croissance',
    diagFamily: 'Famille Botanique',
    diagImmediateAction: 'Action Immédiate pour Aujourd’hui',
    diagWhatItNeeds: 'Ce Qu’Elle Demande Maintenant',
    diagFungusDetected: 'Attaque Fongique Détectée',
    diagNoFungus: 'Aucun champignon visible détecté',
    diagNaturalTreatments: 'Recettes Naturelles & Soins Biologiques',
    diagCulturalTips: 'Bonnes Pratiques de Taille & Aération',
    diagTreatmentSteps: 'Étapes de Rétablissement',
    diagAvoid: 'Ce Qu’il Faut Éviter',
    diagWatering: 'Fréquence d’Arrosage',
    diagSunlight: 'Exposition Idéale',
    diagSoil: 'Terreau & Substrat',
    diagFertilizer: 'Conseil de Fertilisation',
    diagScientificSources: 'Sources Scientifiques de Référence',
    diagCuriosity: 'Curiosité Botanique',
    diagAddToGarden: 'Ajouter à Mon Jardin',
    diagInGarden: 'Déjà dans votre Jardin ✓',
    diagExportReport: 'Télécharger Bilan / WhatsApp',
    diagNewTest: 'Nouveau Diagnostic',
    diagCopyText: 'Copier le Rapport Complet',
    diagCopied: 'Copié avec Succès !',
    diagShareWhatsapp: 'Partager sur WhatsApp',
    
    gardenTitle: 'Mon Jardin Vert',
    gardenSubtitle: 'Suivez l’arrosage, l’engrais et la croissance de vos compagnes végétales.',
    gardenAddFirst: 'Diagnostiquer et Ajouter une Plante',
    gardenWaterNow: 'Arroser Maintenant 💧',
    gardenWateredToday: 'Arrosée aujourd’hui ! 🌿',
    gardenNextWatering: 'Prochain arrosage dans :',
    gardenEveryXDays: 'Arroser tous les',
    gardenStatusHealthy: 'En bonne santé',
    gardenStatusWarning: 'En convalescence',
    gardenStatusSick: 'Besoin de soins',
    gardenViewEvolution: 'Voir l’Évolution en Photos',
    gardenShoppingList: 'Liste de Courses du Jardin',
    gardenSeasonalAdvice: 'Soins de Saison',
    gardenRemove: 'Retirer du jardin',
    gardenAddPlant: 'Diagnostiquer une Nouvelle Plante',
    gardenEmptyTitle: 'Votre jardin est encore vide',
    gardenEmptyDesc: 'Prenez une photo d’une de vos plantes ou utilisez un exemple pour l’ajouter ici et recevoir des rappels d’arrosage.',
    gardenEmptyButton: 'Prendre une Photo Maintenant',
    guideTitle: 'Conseils de Plante SOS pour une Bonne Photo',
    guideClose: 'Fermer le guide',
    guideGotIt: 'Compris, prenons une photo !',
    
    paywallTitle: 'Accès Complet à Plante SOS',
    paywallSubtitle: 'Sauvez vos plantes avec diagnostics illimités, remèdes naturels et rappels d’arrosage.',
    paywallTrialBtn: 'Démarrer l’Essai Gratuit de 7 Jours',
    paywallInstantPix: 'Paiement Direct',
    paywallCard: 'Payer par Carte Bancaire',
    paywallSafePayment: 'Paiement 100% Sécurisé & Chiffré',
    loginTitle: 'Accédez à votre Compte',
    loginEmailPlaceholder: 'Votre adresse e-mail',
    loginPasswordPlaceholder: 'Votre mot de passe',
    loginButton: 'Se Connecter',
    loginSignUpPrompt: 'Pas encore de compte ? Inscrivez-vous',
    loginAlreadyHaveAccount: 'Déjà inscrit ? Connectez-vous',
  },
  de: {
    appTitle: 'Pflanzen SOS',
    appSubtitle: 'Liebevolle und intelligente botanische Diagnose',
    navDiagnose: 'Diagnostizieren',
    navNewDiagnosis: 'Neue Diagnose',
    navGarden: 'Mein Garten',
    navPhotoGuide: 'Foto-Leitfaden',
    navWhatAppDoes: 'Was die App kann',
    navFeaturesShort: 'Funktionen',
    navLogin: 'Anmelden',
    navPlanPro: 'Pro Aktiv',
    navPlanDefault: 'Tarif 14,99',
    
    introBadge: 'Offizieller Leitfaden • Vor dem Start entdecken',
    introHeroTitle: 'Alles, was Pflanzen SOS für Sie und Ihre Pflanzen tut',
    introHeroSubtitle: 'Intelligente Pflanzendiagnose per Foto oder Symptomen, giftfreie Hausmittel, geschätztes Alter und liebevolle Gießerinnerungen.',
    introCta: 'Weiter zum Zugang',
    introFeature1Title: 'Botanische Bestimmung per Foto',
    introFeature1Desc: 'Nehmen Sie ein Foto auf oder laden Sie es hoch. Die App erkennt Trivialnamen, wissenschaftlichen Namen, Familie und schätzt das Alter.',
    introFeature2Title: 'Erkennung von Pilzen & Schädlingen',
    introFeature2Desc: 'Finden Sie heraus, welcher Pilz die Blätter befällt (Mehltau, Alternaria, Rost etc.), Ansteckungsrisiko und typische Anzeichen.',
    introFeature3Title: 'Natürliche Hausmittel & Rezepte',
    introFeature3Desc: 'Lernen Sie Schritt für Schritt biologische Kuren (10% Milchmischung, Natronlösung, Knoblauchextrakt) mit exakten Dosierungen.',
    introFeature4Title: 'Liebevolle Betreuung & Was sie braucht',
    introFeature4Desc: 'Beschreiben Sie Symptome in eigenen Worten. Die App antwortet warmherzig mit Sofortmaßnahmen für heute.',
    introFeature5Title: 'Mein Garten & Gießerinnerungen',
    introFeature5Desc: 'Speichern Sie Pflanzen mit individuellem Gießrhythmus, akustischem Signal, „Jetzt gießen“-Taste und Foto-Entwicklungsvergleich.',
    introFeature6Title: 'Botanischer Bericht zum Download',
    introFeature6Desc: 'Exportieren Sie den vollständigen Diagnosebericht und die Hausmittel als Textdatei zum Speichern, Drucken oder Teilen via WhatsApp.',
    
    scannerHeroTitle: 'Wie geht es Ihrer Pflanze heute?',
    scannerHeroSubtitle: 'Senden Sie ein Nahaufnahme-Foto eines Blattes oder beschreiben Sie die Symptome für einen maßgeschneiderten Pflegeplan.',
    tabPhoto: 'Foto Hochladen',
    tabCamera: 'Foto Machen',
    tabComments: 'Symptome Beschreiben',
    tabSamples: 'Beispielpflanzen',
    dropPhotoText: 'Klicken oder ziehen Sie das Foto hierher',
    dropPhotoSubtext: 'Gute Beleuchtung, JPG, PNG oder WebP',
    selectPhotoButton: 'Foto vom Gerät Wählen',
    takePhotoButton: 'Kamera Öffnen',
    symptomsPrompt: 'Beschreiben Sie, was mit der Pflanze geschieht:',
    symptomsPlaceholder: 'Z.B.: Untere Blätter vergilben und zeigen braune Flecken mit weißem Belag...',
    plantNameOptional: 'Name oder Spitzname der Pflanze (optional)',
    plantNamePlaceholder: 'Z.B.: Meine Wohnzimmer-Monstera, Farn...',
    selectSymptomsHelp: 'Häufige Symptome auswählen:',
    btnDiagnoseNow: 'Pflanze Jetzt Diagnostizieren',
    btnAnalyzing: 'Analysiere und pflege mit Liebe...',
    clearImage: 'Foto entfernen & wechseln',
    
    diagHealthyTitle: 'Gesunde und vitale Pflanze!',
    diagWarningTitle: 'Achtung: Erste Stressanzeichen',
    diagSickTitle: 'Benötigt besondere Pflege & Behandlung',
    diagAgeEstimated: 'Geschätztes Alter',
    diagStage: 'Wachstumsphase',
    diagFamily: 'Botanische Familie',
    diagImmediateAction: 'Sofortmaßnahme für heute',
    diagWhatItNeeds: 'Was sie jetzt braucht',
    diagFungusDetected: 'Pilzbefall Erkannt',
    diagNoFungus: 'Kein sichtbarer Pilzbefall',
    diagNaturalTreatments: 'Natürliche Hausmittel & Kuren',
    diagCulturalTips: 'Rückschnitt & Standort-Tipps',
    diagTreatmentSteps: 'Schritt-für-Schritt-Genesung',
    diagAvoid: 'Was Sie unbedingt vermeiden sollten',
    diagWatering: 'Gießintervall',
    diagSunlight: 'Ideales Licht',
    diagSoil: 'Erde & Substrat',
    diagFertilizer: 'Düngetipp',
    diagScientificSources: 'Wissenschaftliche Referenzen',
    diagCuriosity: 'Botanische Besonderheit',
    diagAddToGarden: 'In Meinem Garten Speichern',
    diagInGarden: 'Bereits in Ihrem Garten ✓',
    diagExportReport: 'Bericht Herunterladen / WhatsApp',
    diagNewTest: 'Neue Diagnose',
    diagCopyText: 'Vollständigen Bericht Kopieren',
    diagCopied: 'Erfolgreich Kopiert!',
    diagShareWhatsapp: 'Über WhatsApp Teilen',
    
    gardenTitle: 'Mein Grüner Garten',
    gardenSubtitle: 'Überwachen Sie Bewässerung, Düngung und Wachstum Ihrer grünen Schützlinge.',
    gardenAddFirst: 'Pflanze Diagnostizieren & Hinzufügen',
    gardenWaterNow: 'Jetzt Gießen 💧',
    gardenWateredToday: 'Heute gegossen! 🌿',
    gardenNextWatering: 'Nächstes Gießen in:',
    gardenEveryXDays: 'Gießen alle',
    gardenStatusHealthy: 'Gesund',
    gardenStatusWarning: 'Erholt sich',
    gardenStatusSick: 'Pflegebedürftig',
    gardenViewEvolution: 'Foto-Vergleich Ansehen',
    gardenShoppingList: 'Einkaufsliste Garten',
    gardenSeasonalAdvice: 'Saisonale Pflegetipps',
    gardenRemove: 'Aus dem Garten entfernen',
    gardenAddPlant: 'Neue Pflanze Diagnostizieren',
    gardenEmptyTitle: 'Ihr Garten ist noch leer',
    gardenEmptyDesc: 'Fotografieren Sie eine Ihrer Pflanzen oder wählen Sie ein Beispiel, um automatische Gießerinnerungen zu erhalten.',
    gardenEmptyButton: 'Jetzt Foto Aufnehmen',
    guideTitle: 'Pflanzen SOS Tipps für ein Gutes Foto',
    guideClose: 'Leitfaden schließen',
    guideGotIt: 'Verstanden, machen wir ein Foto!',
    
    paywallTitle: 'Vollzugang zu Pflanzen SOS',
    paywallSubtitle: 'Retten Sie Ihre Pflanzen mit unbegrenzten Diagnosen, geprüften Naturmitteln und Gießerinnerungen.',
    paywallTrialBtn: '7-tägige kostenlose Testversion starten',
    paywallInstantPix: 'Direktzahlung',
    paywallCard: 'Mit Kreditkarte zahlen',
    paywallSafePayment: '100% Sichere & Verschlüsselte Zahlung',
    loginTitle: 'In Ihr Konto Einloggen',
    loginEmailPlaceholder: 'Ihre registrierte E-Mail',
    loginPasswordPlaceholder: 'Ihr Passwort',
    loginButton: 'Anmelden',
    loginSignUpPrompt: 'Noch kein Konto? Registrieren',
    loginAlreadyHaveAccount: 'Bereits registriert? Anmelden',
  },
  it: {
    appTitle: 'Pianta SOS',
    appSubtitle: 'Diagnosi botanica affettuosa e intelligente',
    navDiagnose: 'Diagnosticare',
    navNewDiagnosis: 'Nuova Diagnosi',
    navGarden: 'Il Mio Giardino',
    navPhotoGuide: 'Guida Foto',
    navWhatAppDoes: 'Cosa fa l’App',
    navFeaturesShort: 'Funzioni',
    navLogin: 'Accedi',
    navPlanPro: 'Pro Attivo',
    navPlanDefault: 'Piano 14,99',
    
    introBadge: 'Guida Ufficiale • Scopri prima di iniziare',
    introHeroTitle: 'Tutto ciò che Pianta SOS fa per te e le tue piante',
    introHeroSubtitle: 'Diagnosi botanica intelligente da foto o sintomi, rimedi naturali senza veleni, età stimata e promemoria affettuosi per l’annaffiatura.',
    introCta: 'Procedi all’Accesso',
    introFeature1Title: 'Identificazione Botanica da Foto',
    introFeature1Desc: 'Scatta una foto o caricala dalla galleria. L’app identifica nome comune, scientifico, famiglia ed età stimata.',
    introFeature2Title: 'Rilevamento Funghi e Parassiti',
    introFeature2Desc: 'Scopri con esattezza quale fungo sta colpendo le foglie (Oidio, Macchia Nera, Peronospora, Ruggine), livello di contagio e sintomi.',
    introFeature3Title: 'Ricette Casalinghe e Naturali',
    introFeature3Desc: 'Impara trattamenti biologici passo dopo passo (latte al 10%, bicarbonato, estratto d’aglio) con dosaggi sicuri.',
    introFeature4Title: 'Accoglienza & Cosa Chiede',
    introFeature4Desc: 'Descrivi i sintomi con le tue parole. L’app risponde con calore indicando un’azione immediata per oggi e cosa serve per riprendersi.',
    introFeature5Title: 'Il Mio Giardino & Promemoria',
    introFeature5Desc: 'Salva le piante con orari di annaffiatura calcolati per ogni specie, avvisi sonori, pulsante "Innaffia ora" e confronto foto prima/dopo.',
    introFeature6Title: 'Referto Botanico Scaricabile',
    introFeature6Desc: 'Esporta il referto completo e le ricette in formato testo per salvarlo sul telefono, stamparlo o inviarlo su WhatsApp.',
    
    scannerHeroTitle: 'Come sta la tua piantina oggi?',
    scannerHeroSubtitle: 'Carica una foto ravvicinata della foglia o descrivi i sintomi con le tue parole per ricevere un piano di cura su misura.',
    tabPhoto: 'Carica Foto',
    tabCamera: 'Scatta Foto',
    tabComments: 'Descrivi Sintomi',
    tabSamples: 'Piante di Esempio',
    dropPhotoText: 'Clicca o trascina qui la foto della tua pianta',
    dropPhotoSubtext: 'Formati JPG, PNG o WebP con buona luce',
    selectPhotoButton: 'Seleziona Foto dal Dispositivo',
    takePhotoButton: 'Apri Fotocamera',
    symptomsPrompt: 'Descrivi cosa sta succedendo alla piantina:',
    symptomsPlaceholder: 'Es: Le foglie inferiori ingialliscono e noto macchioline marroni con polvere bianca...',
    plantNameOptional: 'Nome o soprannome della pianta (opzionale)',
    plantNamePlaceholder: 'Es: La mia Monstera del salotto, felce...',
    selectSymptomsHelp: 'Seleziona i sintomi comuni:',
    btnDiagnoseNow: 'Diagnostica Pianta Ora',
    btnAnalyzing: 'Analisi e cure affettuose in corso...',
    clearImage: 'Rimuovi e cambia foto',
    
    diagHealthyTitle: 'Pianta Sana e Piena di Vita!',
    diagWarningTitle: 'Attenzione ai Primi Segni di Stress',
    diagSickTitle: 'Richiede Cure Speciali e Trattamento',
    diagAgeEstimated: 'Età Stimata',
    diagStage: 'Fase di Crescita',
    diagFamily: 'Famiglia Botanica',
    diagImmediateAction: 'Azione Immediata per Oggi',
    diagWhatItNeeds: 'Cosa Sta Chiedendo Adesso',
    diagFungusDetected: 'Attacco Fungino Rilevato',
    diagNoFungus: 'Nessun fungo visibile rilevato',
    diagNaturalTreatments: 'Ricette Casalinghe & Trattamenti Naturali',
    diagCulturalTips: 'Buone Pratiche di Potatura e Aerazione',
    diagTreatmentSteps: 'Passi di Guarigione Passo dopo Passo',
    diagAvoid: 'Cosa Evitare Assolutamente',
    diagWatering: 'Frequenza di Annaffiatura',
    diagSunlight: 'Luce Ideale',
    diagSoil: 'Terriccio & Substrato',
    diagFertilizer: 'Consiglio di Concimazione',
    diagScientificSources: 'Fonti Scientifiche di Riferimento',
    diagCuriosity: 'Curiosità Botanica',
    diagAddToGarden: 'Salva nel Mio Giardino',
    diagInGarden: 'Già nel tuo Giardino ✓',
    diagExportReport: 'Scarica Referto / WhatsApp',
    diagNewTest: 'Nuova Diagnosi',
    diagCopyText: 'Copia Referto Completo',
    diagCopied: 'Copiato con Successo!',
    diagShareWhatsapp: 'Condividi su WhatsApp',
    
    gardenTitle: 'Il Mio Giardino Verde',
    gardenSubtitle: 'Monitora annaffiature, concimazione e crescita delle tue amiche verdi.',
    gardenAddFirst: 'Diagnostica e Aggiungi Pianta',
    gardenWaterNow: 'Innaffia Ora 💧',
    gardenWateredToday: 'Innaffiata oggi! 🌿',
    gardenNextWatering: 'Prossima annaffiatura in:',
    gardenEveryXDays: 'Innaffiare ogni',
    gardenStatusHealthy: 'In salute',
    gardenStatusWarning: 'In ripresa',
    gardenStatusSick: 'Richiede cure',
    gardenViewEvolution: 'Vedi Evoluzione Fotografica',
    gardenShoppingList: 'Lista della Spesa Giardino',
    gardenSeasonalAdvice: 'Cure Stagionali',
    gardenRemove: 'Rimuovi dal giardino',
    gardenAddPlant: 'Nuova Pianta da Curare',
    gardenEmptyTitle: 'Il tuo giardino è ancora vuoto',
    gardenEmptyDesc: 'Scatta una foto a una delle tue piante per aggiungerla qui e ricevere promemoria di annaffiatura.',
    gardenEmptyButton: 'Scatta una Foto Ora',
    guideTitle: 'Consigli di Pianta SOS per una Buona Foto',
    guideClose: 'Chiudi guida',
    guideGotIt: 'Capito, scattiamo una foto!',
    
    paywallTitle: 'Accesso Completo a Pianta SOS',
    paywallSubtitle: 'Salva le tue piante con diagnosi illimitate, rimedi naturali e promemoria di annaffiatura.',
    paywallTrialBtn: 'Inizia Prova Gratuita di 7 Giorni',
    paywallInstantPix: 'Pagamento Diretto',
    paywallCard: 'Paga con Carta di Credito',
    paywallSafePayment: 'Pagamento 100% Sicuro e Protetto',
    loginTitle: 'Accedi al tuo Account',
    loginEmailPlaceholder: 'La tua email registrata',
    loginPasswordPlaceholder: 'La tua password',
    loginButton: 'Accedi',
    loginSignUpPrompt: 'Non hai ancora un account? Registrati',
    loginAlreadyHaveAccount: 'Hai già un account? Accedi',
  },
};

const LANGUAGE_STORAGE_KEY = 'plantasos_user_language_v1';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  supportedLanguages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved && (saved === 'pt' || saved === 'en' || saved === 'es' || saved === 'fr' || saved === 'de' || saved === 'it')) {
        return saved as Language;
      }
    } catch {
      // ignore
    }
    // Default: Start in Portuguese
    return 'pt';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS.pt;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
