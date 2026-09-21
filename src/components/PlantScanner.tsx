import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  AlertCircle, 
  HelpCircle, 
  Check, 
  ArrowRight,
  MessageSquare,
  Send,
  Leaf,
  PlusCircle,
  X
} from 'lucide-react';
import { motion } from 'motion/react';
import { SAMPLE_PLANTS } from '../data/samplePlants';
import { SamplePlantPhoto } from '../types';
import { useLanguage } from '../utils/languageContext';

interface PlantScannerProps {
  onAnalyze: (
    base64Image: string,
    mimeType: string,
    sampleId?: string,
    userComment?: string,
    plantName?: string
  ) => Promise<void>;
  isLoading: boolean;
  onOpenGuide: () => void;
}

const COMMON_SYMPTOM_TAGS = [
  { id: 'fungos_mofo', label: 'Fungos, mofo ou pó branco', icon: '🍄' },
  { id: 'manchas', label: 'Manchinhas pretas/marrons', icon: '🟤' },
  { id: 'amarelada', label: 'Folhinhas amarelando', icon: '🍂' },
  { id: 'seca', label: 'Parece com sede / seca', icon: '🌾' },
  { id: 'murcha', label: 'Murchinha ou caída', icon: '🥀' },
  { id: 'nao_cresce', label: 'Parou de crescer', icon: '🌱' },
  { id: 'pontas_queimadas', label: 'Pontinhas queimadas', icon: '🔥' },
  { id: 'pragas', label: 'Bichinhos ou teias', icon: '🐛' },
  { id: 'solo_encharcado', label: 'Terra muito encharcada', icon: '💧' },
];

export const PlantScanner: React.FC<PlantScannerProps> = ({
  onAnalyze,
  isLoading,
  onOpenGuide,
}) => {
  const { t } = useLanguage();
  const [activeMode, setActiveMode] = useState<'upload' | 'camera' | 'comments' | 'samples'>('upload');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string>('image/jpeg');
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  
  // User comments & symptoms state
  const [userComment, setUserComment] = useState<string>('');
  const [plantName, setPlantName] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [commentValidationNotice, setCommentValidationNotice] = useState<string | null>(null);

  // Camera state
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraFacing, setCameraFacing] = useState<'environment' | 'user'>('environment');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const commentPhotoInputRef = useRef<HTMLInputElement | null>(null);

  // Cycling tips during scanning
  const [tipIndex, setTipIndex] = useState(0);
  const loadingTips = [
    'Olhando com carinho para as folhinhas e detalhes da sua plantinha...',
    'Analisando os sintomas para entender o que ela está sentindo...',
    'Consultando recomendações botânicas confiáveis (Embrapa e IAC)...',
    'Calculando a idade aproximada e o porte da plantinha...',
    'Preparando um plano de carinho simples para você recuperar sua companheira verde...',
  ];

  useEffect(() => {
    let interval: any;
    if (isLoading) {
      interval = setInterval(() => {
        setTipIndex((prev) => (prev + 1) % loadingTips.length);
      }, 2400);
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  // Clean up camera stream
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Start live camera
  const startCamera = async () => {
    setCameraError(null);
    try {
      stopCamera();
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: cameraFacing,
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(
        'Não foi possível acessar a câmera. Verifique as permissões do navegador ou escolha enviar uma foto da galeria.'
      );
      setCameraActive(false);
    }
  };

  const capturePhotoFromCamera = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    setSelectedImage(dataUrl);
    setImageMimeType('image/jpeg');
    setSelectedSampleId(null);
    stopCamera();
  };

  const switchCameraFacing = async () => {
    const nextFacing = cameraFacing === 'environment' ? 'user' : 'environment';
    setCameraFacing(nextFacing);
    if (cameraActive) {
      stopCamera();
      setTimeout(() => {
        startCamera();
      }, 100);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageMimeType(file.type || 'image/jpeg');
    setSelectedSampleId(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setImageMimeType(file.type || 'image/jpeg');
    setSelectedSampleId(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setSelectedImage(result);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSample = (sample: SamplePlantPhoto) => {
    setSelectedSampleId(sample.id);
    setSelectedImage(sample.dataUrl);
    setImageMimeType('image/svg+xml');
  };

  // Toggle symptom tag and append/sync with the comment
  const handleToggleSymptom = (label: string) => {
    if (selectedSymptoms.includes(label)) {
      setSelectedSymptoms((prev) => prev.filter((s) => s !== label));
    } else {
      setSelectedSymptoms((prev) => [...prev, label]);
      setUserComment((prev) => {
        const trimmed = prev.trim();
        if (!trimmed) return label;
        if (trimmed.toLowerCase().includes(label.toLowerCase())) return prev;
        return `${trimmed}. ${label}`;
      });
    }
  };

  const handleTriggerAnalysis = () => {
    if (isLoading) return;

    const trimmedComment = userComment.trim();
    const finalComment = trimmedComment || (selectedSymptoms.length > 0 ? selectedSymptoms.join(', ') : '');

    // In comments mode without image and without text
    if (!selectedImage && !finalComment) {
      setCommentValidationNotice('Por favor, digite seu comentário ou selecione um dos sintomas acima para que o especialista possa responder.');
      return;
    }

    setCommentValidationNotice(null);
    onAnalyze(
      selectedImage || '',
      imageMimeType,
      selectedSampleId || undefined,
      finalComment || undefined,
      plantName.trim() || undefined
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Upper Mode Selector Tabs & Guide Button */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-3 mb-6">
        <div className="grid grid-cols-2 sm:flex bg-[#EAE2D2] p-1 rounded-xl w-full sm:w-auto gap-1 border border-[#D5C9B3]">
          <button
            id="tab-upload"
            onClick={() => {
              setActiveMode('upload');
              stopCamera();
            }}
            className={`flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
              activeMode === 'upload'
                ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs font-semibold'
                : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
            }`}
          >
            <Upload className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.tabPhoto}</span>
          </button>
          
          <button
            id="tab-camera"
            onClick={() => {
              setActiveMode('camera');
              startCamera();
            }}
            className={`flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
              activeMode === 'camera'
                ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs font-semibold'
                : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
            }`}
          >
            <Camera className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.tabCamera}</span>
          </button>

          <button
            id="tab-comments"
            onClick={() => {
              setActiveMode('comments');
              stopCamera();
            }}
            className={`flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
              activeMode === 'comments'
                ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs font-semibold ring-1 ring-[#1F4D3A]/20'
                : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
            }`}
          >
            <MessageSquare className="w-4 h-4 text-[#6B8F6B]" />
            <span>{t.tabComments}</span>
          </button>

          <button
            id="tab-samples"
            onClick={() => {
              setActiveMode('samples');
              stopCamera();
            }}
            className={`flex items-center justify-center space-x-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-all cursor-pointer ${
              activeMode === 'samples'
                ? 'bg-[#F8F5EE] text-[#1F4D3A] shadow-xs font-semibold'
                : 'text-[#1F4D3A]/70 hover:text-[#1F4D3A]'
            }`}
          >
            <Sparkles className="w-4 h-4 text-[#C45A3C]" />
            <span>{t.tabSamples}</span>
          </button>
        </div>

        <button
          onClick={onOpenGuide}
          className="flex items-center space-x-1.5 text-xs font-semibold text-[#1F4D3A] hover:text-[#1F4D3A] bg-[#F8F5EE] hover:bg-[#EAE2D2] border border-[#E8DFC9] px-3.5 py-2 rounded-xl transition-all self-end md:self-auto cursor-pointer shadow-2xs"
        >
          <HelpCircle className="w-4 h-4 text-[#6B8F6B]" />
          <span>{t.navPhotoGuide}</span>
        </button>
      </div>

      {/* Main Interactive Stage */}
      <div className="bg-[#F8F5EE] rounded-2xl border border-[#E8DFC9] shadow-sm overflow-hidden p-6 sm:p-8">
        
        {/* If an image is selected AND we are in upload/camera/samples mode: preview mode */}
        {selectedImage && activeMode !== 'comments' ? (
          <div className="space-y-5">
            <div className="relative rounded-xl overflow-hidden bg-stone-900 flex items-center justify-center max-h-[440px] min-h-[280px]">
              <img
                src={selectedImage}
                alt="Planta selecionada"
                className="max-h-[440px] w-auto max-w-full object-contain mx-auto"
              />

              {/* Scanning Overlay when analyzing */}
              {isLoading && (
                <div className="absolute inset-0 bg-emerald-950/50 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-white text-center">
                  <div className="relative w-20 h-20 mb-4">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 3, ease: 'linear' }}
                      className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent"
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Sparkles className="w-8 h-8 text-emerald-300 animate-pulse" />
                    </div>
                  </div>

                  {/* Horizontal green laser scanline */}
                  <motion.div
                    animate={{ y: [-130, 130, -130] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                    className="absolute left-0 right-0 h-0.5 bg-emerald-400 shadow-[0_0_12px_#34d399]"
                  />

                  <h3 className="text-lg font-bold font-serif mb-1">
                    Analisando Planta com IA...
                  </h3>
                  <p className="text-xs text-emerald-100 max-w-md h-8 flex items-center justify-center transition-all">
                    {loadingTips[tipIndex]}
                  </p>
                </div>
              )}

              {/* Reset image button */}
              {!isLoading && (
                <button
                  onClick={() => setSelectedImage(null)}
                  className="absolute top-3 right-3 bg-stone-900/80 hover:bg-stone-900 text-white p-2 rounded-full backdrop-blur-md shadow-md transition-all text-xs flex items-center space-x-1 cursor-pointer"
                  title="Escolher outra foto"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span className="hidden sm:inline px-1">Trocar Foto</span>
                </button>
              )}
            </div>

            {/* Optional Comment Input attached to the photo */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-stone-50 border border-stone-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-stone-700 flex items-center space-x-1.5">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Deseja adicionar algum comentário ou sintoma? (Opcional)</span>
                </label>
                <span className="text-[11px] text-stone-400">Ex: seca, amarelada</span>
              </div>
              <input
                type="text"
                value={userComment}
                onChange={(e) => setUserComment(e.target.value)}
                placeholder="Ex: Minha planta está seca, amarelada e não cresce..."
                className="w-full text-xs sm:text-sm px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all"
              />
            </div>

            {/* Action Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-1">
              <p className="text-xs text-[#1F4D3A]/70 text-center sm:text-left">
                Foto pronta! Vamos acolher e analisar cada detalhe para ajudar sua companheira verde.
              </p>

              <button
                id="btn-analyze-photo"
                disabled={isLoading}
                onClick={handleTriggerAnalysis}
                className="w-full sm:w-auto px-8 py-3.5 bg-[#C45A3C] hover:bg-[#B04C30] active:scale-[0.98] disabled:opacity-50 text-[#F8F5EE] font-semibold rounded-xl shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#F8F5EE]" />
                <span>Socorrer Minha Planta 🌿</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        ) : (
          /* Selection Mode by Tab */
          <div>
            {/* TAB 1: UPLOAD FROM GALLERY */}
            {activeMode === 'upload' && (
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D5C9B3] hover:border-[#1F4D3A] bg-[#F8F5EE] hover:bg-[#EAE2D2]/40 rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-4"
              >
                <div className="p-4 rounded-full bg-[#EAE2D2] text-[#1F4D3A] shadow-xs">
                  <Upload className="w-8 h-8 text-[#1F4D3A]" />
                </div>
                <div className="space-y-1">
                  <p className="font-serif font-semibold text-[#1F4D3A] text-lg">
                    Envie a foto da plantinha que você quer cuidar
                  </p>
                  <p className="text-xs text-[#1F4D3A]/70">
                    Pode ser uma foto tirada pelo celular, da galeria ou dos seus arquivos
                  </p>
                </div>
                <span className="inline-flex items-center text-xs font-semibold text-[#1F4D3A] bg-[#F8F5EE] border border-[#D5C9B3] px-5 py-2 rounded-full shadow-2xs hover:bg-[#EAE2D2]">
                  Escolher Foto da Galeria 📸
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
            )}

            {/* TAB 2: LIVE CAMERA */}
            {activeMode === 'camera' && (
              <div className="space-y-4">
                {cameraError ? (
                  <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-center space-y-3">
                    <AlertCircle className="w-8 h-8 text-amber-600 mx-auto" />
                    <p className="text-sm font-medium">{cameraError}</p>
                    <button
                      onClick={startCamera}
                      className="px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-lg text-xs font-semibold"
                    >
                      Tentar Novamente
                    </button>
                  </div>
                ) : (
                  <div className="relative rounded-2xl overflow-hidden bg-black aspect-4/3 flex items-center justify-center">
                    <video
                      ref={videoRef}
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />

                    {/* Shutter Guides */}
                    <div className="absolute inset-8 border border-white/40 rounded-2xl pointer-events-none flex flex-col justify-between p-3">
                      <div className="flex justify-between text-white/70 text-[10px] tracking-wider uppercase">
                        <span>Centralize a folha ou planta</span>
                        <span>Planta SOS</span>
                      </div>
                      <div className="self-center text-white/50 text-xs">
                        +
                      </div>
                    </div>

                    {/* Camera Controls */}
                    <div className="absolute bottom-4 inset-x-0 flex items-center justify-center space-x-6">
                      <button
                        onClick={switchCameraFacing}
                        className="p-3 bg-stone-900/70 hover:bg-stone-900 text-white rounded-full backdrop-blur-sm transition-all cursor-pointer"
                        title="Inverter Câmera"
                      >
                        <RefreshCw className="w-5 h-5" />
                      </button>

                      <button
                        id="btn-shutter"
                        onClick={capturePhotoFromCamera}
                        className="w-16 h-16 rounded-full bg-white border-4 border-emerald-600 flex items-center justify-center shadow-lg active:scale-95 transition-transform cursor-pointer"
                        title="Tirar Foto"
                      >
                        <div className="w-12 h-12 rounded-full bg-emerald-600 flex items-center justify-center text-white">
                          <Camera className="w-6 h-6" />
                        </div>
                      </button>

                      <div className="w-11" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: COMMENTS & SYMPTOMS TAB (Aba de comentários solicitada pelo usuário) */}
            {activeMode === 'comments' && (
              <div className="space-y-6">
                {/* Header of comments section */}
                <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-950 flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-emerald-600 text-white shrink-0 mt-0.5 shadow-2xs">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-emerald-950">
                      Espaço de Acolhimento & Dúvidas da sua Plantinha
                    </h3>
                    <p className="text-xs text-emerald-800/90 mt-0.5 leading-relaxed">
                      Desabafe com suas palavras o que você notou nela. Vamos ler com atenção e explicar o que ela está sentindo e como vocês dois podem superar isso juntos!
                    </p>
                  </div>
                </div>

                {/* Quick 1-click symptoms */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">
                      Toque rápido no que você reparou nela:
                    </span>
                    <span className="text-[11px] text-stone-400">Pode marcar mais de um</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COMMON_SYMPTOM_TAGS.map((tag) => {
                      const isSelected = selectedSymptoms.includes(tag.label);
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleSymptom(tag.label)}
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border flex items-center space-x-1.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-emerald-700 border-emerald-800 text-white shadow-2xs'
                              : 'bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-700'
                          }`}
                        >
                          <span>{tag.icon}</span>
                          <span>{tag.label}</span>
                          {isSelected && <Check className="w-3 h-3 ml-0.5" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* User Comment Textarea */}
                <div className="space-y-1.5">
                  <label htmlFor="user-comment-input" className="block text-xs font-bold text-stone-800">
                    O que mais você gostaria de contar para o especialista?
                  </label>
                  <textarea
                    id="user-comment-input"
                    rows={4}
                    value={userComment}
                    onChange={(e) => setUserComment(e.target.value)}
                    placeholder="Exemplo: Oi! Minha plantinha começou a amarelar as folhas de baixo e estou com medo dela morrer. Ela fica perto da janela e rego duas vezes por semana. O que posso fazer para salvá-la?"
                    className="w-full text-xs sm:text-sm p-3.5 bg-white border border-stone-300 rounded-xl text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all leading-relaxed"
                  />
                  <p className="text-[11px] text-stone-500">
                    💚 Fique à vontade para escrever como se estivesse conversando com um amigo apaixonado por plantas.
                  </p>
                </div>

                {/* Optional Plant Name input */}
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/70 space-y-1">
                  <label htmlFor="plant-name-input" className="block text-xs font-bold text-stone-700 flex items-center space-x-1.5">
                    <Leaf className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Sabe qual é a planta? (Opcional)</span>
                  </label>
                  <input
                    id="plant-name-input"
                    type="text"
                    value={plantName}
                    onChange={(e) => setPlantName(e.target.value)}
                    placeholder="Ex: Samambaia, Jiboia, Suculenta, Tomateiro, etc."
                    className="w-full text-xs sm:text-sm px-3.5 py-2 bg-white border border-stone-300 rounded-lg text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>

                {/* Optional Photo Attachment inside the comment tab */}
                <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-stone-700 flex items-center space-x-1.5">
                      <Camera className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Deseja anexar uma foto junto com o comentário? (Opcional)</span>
                    </span>
                    {selectedImage && (
                      <button
                        type="button"
                        onClick={() => setSelectedImage(null)}
                        className="text-[11px] text-rose-600 hover:text-rose-800 flex items-center space-x-1 font-semibold"
                      >
                        <X className="w-3 h-3" />
                        <span>Remover foto</span>
                      </button>
                    )}
                  </div>

                  {selectedImage ? (
                    <div className="relative rounded-lg overflow-hidden border border-emerald-300 bg-stone-900 max-h-36 flex items-center justify-center">
                      <img
                        src={selectedImage}
                        alt="Foto anexada"
                        className="max-h-36 object-contain"
                      />
                      <span className="absolute bottom-2 left-2 bg-emerald-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-xs flex items-center space-x-1">
                        <Check className="w-3 h-3" />
                        <span>Foto anexada ao comentário</span>
                      </span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={() => commentPhotoInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white hover:bg-stone-100 text-stone-700 border border-stone-300 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Escolher Foto</span>
                      </button>
                      <span className="text-[11px] text-stone-500">
                        (Você pode enviar apenas o comentário sem foto se preferir)
                      </span>
                      <input
                        ref={commentPhotoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>

                {/* Validation notice */}
                {commentValidationNotice && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center space-x-2">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>{commentValidationNotice}</span>
                  </div>
                )}

                {/* Submit Comment button */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <p className="text-[11px] text-stone-500 text-center sm:text-left">
                    O especialista responderá ponto a ponto ao que você escreveu.
                  </p>

                  <button
                    id="btn-submit-comment"
                    disabled={isLoading}
                    onClick={handleTriggerAnalysis}
                    className="w-full sm:w-auto px-7 py-3 bg-emerald-800 hover:bg-emerald-900 active:scale-[0.98] disabled:opacity-50 text-white font-semibold rounded-xl shadow-md flex items-center justify-center space-x-2 transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4 text-emerald-300" />
                    <span>Ajudar Minha Planta com o Especialista 🌿</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: SAMPLE PLANTS */}
            {activeMode === 'samples' && (
              <div className="space-y-4">
                <div className="text-center sm:text-left">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Selecione um exemplo botânico para testar sem precisar de foto:
                  </h3>
                  <p className="text-xs text-stone-500">
                    Casos reais de diagnóstico com plantas sadias e doenças frequentes
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {SAMPLE_PLANTS.map((sample) => (
                    <button
                      key={sample.id}
                      onClick={() => handleSelectSample(sample)}
                      className="flex items-center p-3 rounded-xl border border-stone-200 hover:border-emerald-600 bg-stone-50/50 hover:bg-emerald-50/40 text-left transition-all group cursor-pointer"
                    >
                      <img
                        src={sample.dataUrl}
                        alt={sample.title}
                        className="w-16 h-16 rounded-lg object-cover bg-stone-100 border border-stone-200 mr-3 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-semibold text-stone-900 text-xs truncate group-hover:text-emerald-900">
                            {sample.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-stone-500 italic truncate">
                          {sample.species}
                        </p>
                        <p className="text-[10px] text-stone-600 line-clamp-1 mt-0.5">
                          {sample.condition}
                        </p>
                      </div>
                      <span className="p-1.5 rounded-full bg-white group-hover:bg-emerald-600 text-stone-400 group-hover:text-white shadow-xs ml-2 shrink-0 transition-colors">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
