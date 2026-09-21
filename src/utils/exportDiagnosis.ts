import { PlantDiagnosisResult } from '../types';

/**
 * Generates a cleanly formatted text summary of the diagnosis result
 * suitable for saving as a file, copying to clipboard, or sharing via WhatsApp / messaging apps.
 */
export function generateDiagnosisTextSummary(diagnosis: PlantDiagnosisResult): string {
  const dateStr = new Date(diagnosis.timestamp || Date.now()).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const statusLabel =
    diagnosis.healthStatus === 'healthy'
      ? '✅ Saudável'
      : diagnosis.healthStatus === 'warning'
      ? '⚠️ Atenção / Estresse Leve'
      : '🚨 Doença ou Praga Detectada';

  const lines: string[] = [];

  lines.push('====================================================');
  lines.push('🌿 DIAGNÓSTICO BOTÂNICO & GUIA DE CUIDADOS');
  lines.push('    Planta SOS (plantasos.com.br) - Medicina das Plantas');
  lines.push(`    Data da Análise: ${dateStr}`);
  lines.push('====================================================\n');

  // Identificação
  lines.push('📋 IDENTIFICAÇÃO DA PLANTA');
  lines.push(`• Nome Popular: ${diagnosis.species.commonName}`);
  lines.push(`• Nome Científico: ${diagnosis.species.scientificName}`);
  lines.push(`• Família Botânica: ${diagnosis.species.family}`);
  lines.push(`• Idade Estimada: ${diagnosis.estimatedAge}`);
  lines.push(`• Estágio de Desenvolvimento: ${diagnosis.growthStage}`);
  lines.push(`• Sobre a Espécie: ${diagnosis.species.description}\n`);

  // Relato do Usuário (se houver)
  if (diagnosis.userComment) {
    lines.push('💬 SEU RELATO / SINTOMAS INFORMADOS');
    lines.push(`"${diagnosis.userComment}"\n`);
  }

  if (diagnosis.responseToUserComment) {
    lines.push('🤖 RESPOSTA DO ESPECIALISTA AO SEU RELATO');
    lines.push(`${diagnosis.responseToUserComment}\n`);
  }

  // Estado de Saúde
  lines.push('🩺 AVALIAÇÃO FITOSSANITÁRIA');
  lines.push(`• Estado Geral: ${statusLabel}`);
  lines.push(`• Condição / Doença: ${diagnosis.diagnosis.diseaseName}`);
  lines.push(`• Gravidade: ${diagnosis.diagnosis.severity.toUpperCase()}`);
  lines.push(`• Explicação: ${diagnosis.diagnosis.explanation}`);

  if (diagnosis.diagnosis.causes && diagnosis.diagnosis.causes.length > 0) {
    lines.push('• Causas Prováveis:');
    diagnosis.diagnosis.causes.forEach((cause) => {
      lines.push(`  - ${cause}`);
    });
  }
  lines.push('');

  // Identificação e Tratamento de Fungos (se houver)
  if (diagnosis.fungalAnalysis) {
    lines.push('🔬 IDENTIFICAÇÃO FITOPATOLÓGICA DE FUNGOS & TRATAMENTO');
    if (diagnosis.fungalAnalysis.isFungusDetected) {
      lines.push(`• Fungo Detectado: ${diagnosis.fungalAnalysis.fungusCommonName || 'Fungo Patogênico'}`);
      if (diagnosis.fungalAnalysis.fungusScientificName) {
        lines.push(`• Nome Científico: ${diagnosis.fungalAnalysis.fungusScientificName}`);
      }
      lines.push(`• Risco Para Outras Plantas: ${diagnosis.fungalAnalysis.riskToOtherPlants?.toUpperCase() || 'MODERADO'}`);

      if (diagnosis.fungalAnalysis.fungalSymptomsIdentified && diagnosis.fungalAnalysis.fungalSymptomsIdentified.length > 0) {
        lines.push('• Sinais Fúngicos Identificados:');
        diagnosis.fungalAnalysis.fungalSymptomsIdentified.forEach((sym) => {
          lines.push(`  - ${sym}`);
        });
      }

      if (diagnosis.fungalAnalysis.naturalTreatments && diagnosis.fungalAnalysis.naturalTreatments.length > 0) {
        lines.push('\n🍵 RECEITAS NATURAIS PARA ELIMINAR O FUNGO:');
        diagnosis.fungalAnalysis.naturalTreatments.forEach((recipe, idx) => {
          lines.push(`  [Receita #${idx + 1}] ${recipe.recipeName}`);
          lines.push(`  - Ingredientes: ${recipe.ingredients}`);
          lines.push(`  - Como Preparar & Aplicar: ${recipe.preparationAndApplication}`);
          lines.push(`  - Frequência: ${recipe.frequency}\n`);
        });
      }

      if (diagnosis.fungalAnalysis.culturalControlTips && diagnosis.fungalAnalysis.culturalControlTips.length > 0) {
        lines.push('✂️ Dicas de Manejo Sanitário Contra o Fungo:');
        diagnosis.fungalAnalysis.culturalControlTips.forEach((tip) => {
          lines.push(`  - ${tip}`);
        });
      }
    } else {
      lines.push('• Análise: Nenhum sinal ativo de ataque fúngico foi detectado na folhagem.');
      lines.push('• Dica preventiva: Mantenha boa circulação de ar e regue direto na terra sem molhar as folhas.');
    }
    lines.push('\n');
  }

  // O que ela está precisando para melhorar
  lines.push('💚 O QUE ELA ESTÁ PRECISANDO PARA PODER MELHORAR?');
  lines.push(`⚡ Ação Imediata Para Hoje:`);
  lines.push(`  ${diagnosis.recoveryPlan.immediateAction}\n`);
  lines.push(`🌱 O que a planta realmente precisa:`);
  lines.push(`  ${diagnosis.recoveryPlan.whatItNeeds}\n`);

  if (diagnosis.recoveryPlan.treatmentSteps && diagnosis.recoveryPlan.treatmentSteps.length > 0) {
    lines.push('📋 Passo a Passo de Recuperação:');
    diagnosis.recoveryPlan.treatmentSteps.forEach((step, idx) => {
      lines.push(`  ${idx + 1}. ${step}`);
    });
    lines.push('');
  }

  if (diagnosis.recoveryPlan.thingsToAvoid && diagnosis.recoveryPlan.thingsToAvoid.length > 0) {
    lines.push('⚠️ O Que NÃO Fazer Agora:');
    diagnosis.recoveryPlan.thingsToAvoid.forEach((item) => {
      lines.push(`  - ${item}`);
    });
    lines.push('');
  }

  // Dicas práticas diárias
  lines.push('💧 GUIA PRÁTICO DE CUIDADOS');
  lines.push(`• Rega: ${diagnosis.quickCareTips.watering.frequency} (a cada ~${diagnosis.quickCareTips.watering.daysInterval} dias)`);
  lines.push(`  Dica: ${diagnosis.quickCareTips.watering.tip}`);
  lines.push(`• Iluminação: ${diagnosis.quickCareTips.sunlight.level}`);
  lines.push(`  Dica: ${diagnosis.quickCareTips.sunlight.tip}`);
  lines.push(`• Substrato / Terra: ${diagnosis.quickCareTips.soil}`);
  lines.push(`• Adubação: ${diagnosis.quickCareTips.fertilizer}\n`);

  // Fontes científicas
  if (diagnosis.scientificSources && diagnosis.scientificSources.length > 0) {
    lines.push('🔬 FONTES AGRONÔMICAS CONSULTADAS');
    diagnosis.scientificSources.forEach((source) => {
      lines.push(`• ${source.institution}: ${source.referenceNote}`);
    });
    lines.push('');
  }

  if (diagnosis.funFact) {
    lines.push(`💡 CURIOSIDADE BOTÂNICA: ${diagnosis.funFact}\n`);
  }

  lines.push('====================================================');
  lines.push('Salvo com Planta SOS (plantasos.com.br) - O médico da sua planta');
  lines.push('====================================================');

  return lines.join('\n');
}
