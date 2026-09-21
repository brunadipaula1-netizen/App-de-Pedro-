import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  Droplet, 
  Sun, 
  Layers, 
  Sprout, 
  ShieldCheck, 
  Heart, 
  PlusCircle, 
  RotateCcw, 
  Sparkles,
  Info,
  ExternalLink,
  RefreshCw,
  MessageSquare,
  FileDown,
  Copy,
  Check,
  Share2,
  X,
  FileText,
  FlaskConical
} from 'lucide-react';
import { PlantaSosLogo } from './PlantaSosLogo';
import { PlantDiagnosisResult } from '../types';
import { generateDiagnosisTextSummary } from '../utils/exportDiagnosis';
import { FungalTreatmentCard } from './FungalTreatmentCard';
import { useLanguage } from '../utils/languageContext';

interface DiagnosisResultViewProps {
  diagnosis: PlantDiagnosisResult;
  onAddToGarden: (diagnosis: PlantDiagnosisResult) => void;
  onReset: () => void;
  isAlreadyInGarden: boolean;
  onRetryAnalysis?: () => void;
}

export const DiagnosisResultView: React.FC<DiagnosisResultViewProps> = ({
  diagnosis,
  onAddToGarden,
  onReset,
  isAlreadyInGarden,
  onRetryAnalysis,
}) => {
  const { t } = useLanguage();
  const isHealthy = diagnosis.diagnosis.isHealthy || diagnosis.healthStatus === 'healthy';
  const isWarning = diagnosis.healthStatus === 'warning';

  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [exportedText, setExportedText] = useState<string>('');

  const handleOpenExport = () => {
    const text = generateDiagnosisTextSummary(diagnosis);
    setExportedText(text);
    setIsExportModalOpen(true);
    setCopiedSuccess(false);
  };

  const handleCopyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(exportedText);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2500);
    } catch (err) {
      console.error('Falha ao copiar texto:', err);
    }
  };

  const handleDownloadTxt = () => {
    try {
      const sanitizedName = (diagnosis.species.commonName || 'diagnostico-planta')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-');
      const filename = `diagnostico-${sanitizedName}-${new Date().toISOString().slice(0, 10)}.txt`;
      const blob = new Blob([exportedText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Falha ao baixar arquivo de texto:', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Diagnóstico: ${diagnosis.species.commonName}`,
          text: exportedText,
        });
      } catch (err: any) {
        // User cancelled or share failed, fallback to copy
        if (err.name !== 'AbortError') {
          handleCopyToClipboard();
        }
      }
    } else {
      handleCopyToClipboard();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6 animate-fadeIn pb-12">
      {/* Top Quick Status & Restart Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-4 bg-emerald-50/90 border border-emerald-200/90 rounded-2xl shadow-2xs">
        <div className="flex items-center space-x-2 text-xs font-semibold text-emerald-950">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>Diagnóstico botânico pronto</span>
        </div>
        <div className="flex items-center space-x-2 self-end sm:self-auto">
          <button
            id="btn-export-top"
            onClick={handleOpenExport}
            className="px-3.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer"
            title="Exportar resumo de texto para salvar ou compartilhar"
          >
            <FileText className="w-3.5 h-3.5 text-emerald-700" />
            <span>Exportar Diagnóstico</span>
          </button>

          <button
            onClick={onReset}
            className="px-3.5 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-2xs flex items-center space-x-1.5 transition-all cursor-pointer"
            title="Reiniciar para fazer outro diagnóstico"
          >
            <RotateCcw className="w-3.5 h-3.5 text-emerald-700" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      {/* High demand notice if active */}
      {diagnosis.temporaryHighDemandNotice && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200/90 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-xs">
          <div className="flex items-start space-x-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-950">Servidores do Gemini em alta demanda temporária</p>
              <p className="text-amber-800 mt-0.5">{diagnosis.temporaryHighDemandNotice}</p>
            </div>
          </div>
          {onRetryAnalysis && (
            <button
              onClick={onRetryAnalysis}
              className="shrink-0 px-3 py-1.5 bg-amber-600 text-white rounded-lg font-semibold hover:bg-amber-700 transition-colors flex items-center space-x-1.5 shadow-xs"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Tentar Novamente</span>
            </button>
          )}
        </div>
      )}

      {/* Top Header with Photo and Core Identification */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
        <div className="flex flex-col md:flex-row">
          {/* Photo thumbnail */}
          <div className="md:w-5/12 relative bg-stone-900 min-h-[240px] md:min-h-full">
            <img
              src={diagnosis.imageUrl}
              alt={diagnosis.species.commonName}
              className="w-full h-full object-cover max-h-[340px]"
            />
            <div className="absolute top-3 left-3">
              {isHealthy ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-600 text-white shadow-md">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Planta Saudável & Linda ✨</span>
                </span>
              ) : isWarning ? (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-600 text-white shadow-md">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Precisa de Carinho / Estresse 💧</span>
                </span>
              ) : (
                <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-rose-600 text-white shadow-md">
                  <Heart className="w-3.5 h-3.5" />
                  <span>Doentinha / Vamos Salvar Juntos 💚</span>
                </span>
              )}
            </div>
          </div>

          {/* Core Info */}
          <div className="p-6 md:w-7/12 flex flex-col justify-between space-y-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                Família: {diagnosis.species.family}
              </span>

              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#1F4D3A] mt-2">
                {diagnosis.species.commonName}
              </h1>

              <p className="text-sm font-medium italic text-stone-500">
                {diagnosis.species.scientificName}
              </p>

              <p className="text-xs text-stone-600 mt-2 line-clamp-3">
                {diagnosis.species.description}
              </p>
            </div>

            {/* Estimated Age Box */}
            <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-start space-x-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  Idade Estimada da Planta
                </p>
                <p className="text-sm font-bold text-stone-900">
                  {diagnosis.estimatedAge}
                </p>
                <p className="text-[11px] text-stone-500 mt-0.5">
                  Fase de vida: <strong className="text-emerald-800 font-semibold">{diagnosis.growthStage}</strong>
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <button
                id="btn-add-to-garden"
                onClick={() => onAddToGarden(diagnosis)}
                disabled={isAlreadyInGarden}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center space-x-2 transition-all ${
                  isAlreadyInGarden
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : 'bg-emerald-800 hover:bg-emerald-900 text-white shadow-sm'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>{isAlreadyInGarden ? t.diagInGarden : t.diagAddToGarden}</span>
              </button>

              <button
                id="btn-export-quick"
                onClick={handleOpenExport}
                className="py-2.5 px-4 rounded-xl text-xs font-bold border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 flex items-center justify-center space-x-1.5 transition-all shadow-2xs cursor-pointer"
                title="Exportar resumo de texto para salvar ou compartilhar"
              >
                <FileText className="w-4 h-4 text-emerald-700" />
                <span>{t.diagExportReport}</span>
              </button>

              <button
                onClick={onReset}
                className="py-2.5 px-3.5 rounded-xl text-xs font-bold border border-stone-300 bg-white text-stone-800 hover:bg-stone-100 flex items-center justify-center space-x-1.5 transition-all shadow-2xs cursor-pointer"
                title="Reiniciar e analisar outra planta"
              >
                <RotateCcw className="w-3.5 h-3.5 text-stone-700" />
                <span>{t.diagNewTest}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Response to User's Comments / Symptoms */}
      {(diagnosis.userComment || diagnosis.responseToUserComment) && (
        <div className="bg-gradient-to-br from-emerald-50 via-teal-50/40 to-white rounded-2xl border border-emerald-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-emerald-100/90 pb-3">
            <div className="flex items-center space-x-2.5">
              <span className="p-2 rounded-xl bg-emerald-700 text-white shadow-2xs">
                <Heart className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-emerald-950">
                  Recado Afetuoso do Botânico para Você 💚
                </h2>
                <p className="text-[11px] text-emerald-800">
                  Conversa atenciosa e direta sobre as dúvidas que você compartilhou conosco
                </p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-white px-2.5 py-1 rounded-full border border-emerald-200 shadow-2xs shrink-0">
              Amigo Botânico
            </span>
          </div>

          {diagnosis.userComment && (
            <div className="p-3.5 rounded-xl bg-white/90 border border-emerald-200 text-xs text-stone-700 shadow-2xs">
              <span className="font-bold text-emerald-900 block mb-1">
                💬 O que você nos contou com carinho:
              </span>
              <p className="italic text-stone-800 font-medium">
                "{diagnosis.userComment}"
              </p>
            </div>
          )}

          {diagnosis.responseToUserComment && (
            <div className="p-4 rounded-xl bg-white border border-emerald-300 shadow-xs space-y-2">
              <div className="flex items-center space-x-2 text-xs font-bold text-emerald-900">
                <Sparkles className="w-4 h-4 text-emerald-700" />
                <span>Orientação do Botânico:</span>
              </div>
              <div className="text-xs sm:text-sm text-stone-700 leading-relaxed whitespace-pre-line space-y-2">
                {diagnosis.responseToUserComment}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Diagnosis Details Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="text-base font-bold text-stone-900 flex items-center space-x-2">
            <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
              <Sprout className="w-4 h-4" />
            </span>
            <span>Como a Sua Plantinha Está se Sentindo 🌿</span>
          </h2>
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
            isHealthy
              ? 'bg-emerald-100 text-emerald-800'
              : 'bg-amber-100 text-amber-900'
          }`}>
            Nível: {isHealthy ? 'Saudável' : diagnosis.diagnosis.severity === 'alta' ? 'Requer Atenção Rápida' : 'Fácil de Tratar'}
          </span>
        </div>

        <div>
          <h3 className="text-lg font-bold text-stone-900 font-serif">
            {diagnosis.diagnosis.diseaseName}
          </h3>

          <div className="mt-2 p-3.5 rounded-xl bg-stone-50 border border-stone-200/70 text-stone-700 text-sm leading-relaxed">
            <p className="font-medium text-stone-900 mb-1 text-xs uppercase tracking-wide flex items-center">
              <Info className="w-3.5 h-3.5 mr-1.5 text-emerald-700" />
              Em palavras simples para você:
            </p>
            {diagnosis.diagnosis.explanation}
          </div>
        </div>

        {diagnosis.diagnosis.causes && diagnosis.diagnosis.causes.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-stone-700 uppercase tracking-wider mb-2">
              Principais motivos que provocam isso:
            </p>
            <div className="grid sm:grid-cols-2 gap-2">
              {diagnosis.diagnosis.causes.map((cause, idx) => (
                <div key={idx} className="flex items-start text-xs text-stone-600 bg-stone-50 p-2.5 rounded-lg border border-stone-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 mr-2 shrink-0" />
                  <span>{cause}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* DETAILED FUNGAL IDENTIFICATION & TREATMENT SECTION (Opção de identificar o fungo e dizer como tratar) */}
      {diagnosis.fungalAnalysis && (
        <FungalTreatmentCard
          fungalAnalysis={diagnosis.fungalAnalysis}
          plantName={diagnosis.species.commonName}
        />
      )}

      {/* CORE REQUEST: O que ela está precisando para poder melhorar */}
      <div className="bg-gradient-to-br from-emerald-900 to-teal-950 text-white rounded-2xl shadow-md p-6 sm:p-7 space-y-5">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 rounded-xl bg-emerald-700/60 text-emerald-300">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-serif">
              O que a sua plantinha está pedindo agora 💧
            </h2>
            <p className="text-xs text-emerald-200">
              Passo a passo com muito carinho para você cuidar dela hoje mesmo, sem complicação
            </p>
          </div>
        </div>

        {/* Immediate Action highlight */}
        <div className="p-4 rounded-xl bg-emerald-800/60 border border-emerald-600/40">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1">
            💚 Primeiro Gesto de Cuidado Para Hoje:
          </p>
          <p className="text-sm font-semibold text-white">
            {diagnosis.recoveryPlan.immediateAction}
          </p>
        </div>

        {/* What it needs summary */}
        <div className="p-4 rounded-xl bg-emerald-950/70 border border-emerald-700/40 space-y-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            🌱 O Que Vai Fazer Ela Ficar Forte & Verde de Novo:
          </p>
          <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed">
            {diagnosis.recoveryPlan.whatItNeeds}
          </p>
        </div>

        {/* Practical Treatment Steps */}
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
            Receitinha de Carinho & Recuperação Passo a Passo:
          </p>
          <div className="space-y-2">
            {diagnosis.recoveryPlan.treatmentSteps.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start text-xs sm:text-sm bg-emerald-800/40 p-3 rounded-xl border border-emerald-700/30"
              >
                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-emerald-600 text-white text-[11px] font-bold mr-3 shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="text-emerald-50 leading-relaxed">{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Things to Avoid */}
        {diagnosis.recoveryPlan.thingsToAvoid && diagnosis.recoveryPlan.thingsToAvoid.length > 0 && (
          <div className="pt-2 border-t border-emerald-800/60">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
              ⚠️ O que você NÃO deve fazer agora para não machucá-la:
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-emerald-200">
              {diagnosis.recoveryPlan.thingsToAvoid.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Practical and Short Daily Care Tips */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 space-y-4">
        <h2 className="text-base font-bold text-stone-900 flex items-center space-x-2">
          <span className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
            <Sparkles className="w-4 h-4" />
          </span>
          <span>Manual de Carinho & Cuidados do Dia a Dia 🌿</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Watering */}
          <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 space-y-2">
            <div className="flex items-center space-x-2 text-emerald-800 font-semibold text-xs">
              <Droplet className="w-4 h-4 text-emerald-600" />
              <span>Rega Personalizada</span>
            </div>
            <p className="text-sm font-bold text-stone-900">
              {diagnosis.quickCareTips.watering.frequency}
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              {diagnosis.quickCareTips.watering.tip}
            </p>
          </div>

          {/* Sunlight */}
          <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 space-y-2">
            <div className="flex items-center space-x-2 text-amber-700 font-semibold text-xs">
              <Sun className="w-4 h-4 text-amber-600" />
              <span>Iluminação Ideal</span>
            </div>
            <p className="text-sm font-bold text-stone-900">
              {diagnosis.quickCareTips.sunlight.level}
            </p>
            <p className="text-xs text-stone-600 leading-relaxed">
              {diagnosis.quickCareTips.sunlight.tip}
            </p>
          </div>

          {/* Soil */}
          <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 space-y-2">
            <div className="flex items-center space-x-2 text-stone-700 font-semibold text-xs">
              <Layers className="w-4 h-4 text-stone-600" />
              <span>Substrato / Terra</span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              {diagnosis.quickCareTips.soil}
            </p>
          </div>

          {/* Fertilizer */}
          <div className="p-4 rounded-xl border border-stone-100 bg-stone-50/80 space-y-2">
            <div className="flex items-center space-x-2 text-emerald-800 font-semibold text-xs">
              <Sprout className="w-4 h-4 text-emerald-600" />
              <span>Adubação Simples</span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed">
              {diagnosis.quickCareTips.fertilizer}
            </p>
          </div>
        </div>
      </div>

      {/* Scientific Sources & Fact */}
      <div className="bg-stone-100/80 rounded-2xl p-5 border border-stone-200/80 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs font-semibold text-stone-700">
            <ShieldCheck className="w-4 h-4 text-emerald-700" />
            <span>Fontes Agronômicas & Instituições Confiáveis</span>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-2 text-xs">
          {diagnosis.scientificSources.map((source, idx) => (
            <div key={idx} className="bg-white p-2.5 rounded-lg border border-stone-200/60">
              <p className="font-bold text-stone-900">{source.institution}</p>
              <p className="text-stone-500 text-[11px] mt-0.5">{source.referenceNote}</p>
            </div>
          ))}
        </div>

        {diagnosis.funFact && (
          <div className="pt-2 border-t border-stone-200 text-xs text-stone-600 italic">
            💡 <strong>Você sabia?</strong> {diagnosis.funFact}
          </div>
        )}
      </div>

      {/* Bottom Action Card to Restart & Export Diagnosis */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="space-y-1">
          <h3 className="text-sm font-bold text-stone-900 flex items-center justify-center sm:justify-start space-x-2">
            <FileText className="w-4 h-4 text-emerald-700" />
            <span>Salvar orientações ou analisar outra planta?</span>
          </h3>
          <p className="text-xs text-stone-500 max-w-md">
            Exporte o resumo com o protocolo de cuidados para consultar offline ou envie para alguém pelo WhatsApp.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
          <button
            id="btn-export-bottom"
            onClick={handleOpenExport}
            className="w-full sm:w-auto shrink-0 px-4 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-xl text-xs font-bold shadow-2xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
            title="Exportar orientações de cuidados"
          >
            <FileDown className="w-4 h-4 text-emerald-700" />
            <span>Salvar Resumo / WhatsApp 📲</span>
          </button>

          <button
            onClick={onReset}
            className="w-full sm:w-auto shrink-0 px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold shadow-xs flex items-center justify-center space-x-2 transition-all cursor-pointer"
            title="Reiniciar e voltar para a tela de diagnóstico"
          >
            <RotateCcw className="w-4 h-4 text-emerald-300" />
            <span>Cuidar de Outra Plantinha 🌿</span>
          </button>
        </div>
      </div>

      {/* MODAL: Exportar Diagnóstico (Resumo em formato de texto) */}
      {isExportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-xs animate-fadeIn">
          <div 
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-stone-200"
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-dialog-title"
          >
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-stone-200 bg-stone-50/80 flex items-center justify-between">
              <div className="flex items-center space-x-2.5">
                <PlantaSosLogo size={36} />
                <div>
                  <h3 id="export-dialog-title" className="text-base font-bold text-stone-900">
                    Exportar Diagnóstico & Cuidados
                  </h3>
                  <p className="text-xs text-stone-500">
                    Resumo gerado pelo Planta SOS (plantasos.com.br)
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsExportModalOpen(false)}
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 transition-colors cursor-pointer"
                title="Fechar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body - Text Area */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              <div className="flex items-center justify-between text-xs text-stone-600">
                <span className="font-semibold text-stone-700">
                  Pré-visualização do texto gerado:
                </span>
                <span className="text-[11px] text-stone-400">
                  {exportedText.length} caracteres
                </span>
              </div>

              <div className="relative">
                <textarea
                  readOnly
                  value={exportedText}
                  rows={13}
                  className="w-full font-mono text-xs sm:text-[13px] leading-relaxed p-4 bg-stone-900 text-emerald-300 rounded-xl border border-stone-800 shadow-inner focus:outline-none select-all"
                  aria-label="Texto do diagnóstico exportado"
                />
              </div>

              <p className="text-[11px] text-stone-500 leading-relaxed">
                💡 Este resumo contém toda a identificação da planta, diagnóstico fitossanitário, passos imediatos de recuperação recomendados (com embasamento da Embrapa) e intervalo exato de rega.
              </p>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 sm:p-5 border-t border-stone-200 bg-stone-50/80 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  id="btn-copy-summary"
                  onClick={handleCopyToClipboard}
                  className={`flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer ${
                    copiedSuccess
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 shadow-2xs'
                  }`}
                >
                  {copiedSuccess ? (
                    <>
                      <Check className="w-4 h-4 text-white" />
                      <span>Copiado com Sucesso! ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-stone-700" />
                      <span>Copiar Texto</span>
                    </>
                  )}
                </button>

                <button
                  id="btn-share-native"
                  onClick={handleNativeShare}
                  className="flex-1 sm:flex-none px-4 py-2.5 bg-white hover:bg-stone-100 text-stone-800 border border-stone-300 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-2xs transition-all cursor-pointer"
                  title="Compartilhar pelo WhatsApp, e-mail ou redes"
                >
                  <Share2 className="w-4 h-4 text-emerald-700" />
                  <span>Compartilhar</span>
                </button>
              </div>

              <div className="flex items-center space-x-2 w-full sm:w-auto">
                <button
                  id="btn-download-txt"
                  onClick={handleDownloadTxt}
                  className="flex-1 sm:flex-none px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-md transition-all cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-emerald-300" />
                  <span>Baixar Arquivo .TXT</span>
                </button>

                <button
                  onClick={() => setIsExportModalOpen(false)}
                  className="px-3.5 py-2.5 text-stone-600 hover:text-stone-900 text-xs font-semibold rounded-xl hover:bg-stone-200/50 transition-colors cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
