
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Layout } from './components/Layout';
import { Step, LiverySettings, GenerationHistory, STYLE_PRESETS, SavedPalette, MaterialFinish, NeonTarget, MaskMode } from './types';
import { geminiService } from './services/geminiService';
import { 
  Upload, 
  Image as ImageIcon, 
  Settings2, 
  Zap, 
  Download, 
  History, 
  Trash2, 
  AlertCircle,
  FileCode,
  Palette,
  Monitor,
  X,
  Sparkles,
  Star,
  CheckCircle,
  Edit3,
  Flame,
  Plus,
  Bookmark,
  Layers,
  ShieldCheck,
  Info,
  Cpu,
  ZapOff,
  ChevronRight,
  Shield,
  Bolt,
  Activity,
  Maximize2,
  BoxSelect,
  Type,
  Grip,
  MessageSquarePlus,
  Wand2,
  ChevronDown,
  LayoutGrid,
  Eraser,
  Brush,
  Layers2,
  Eye,
  EyeOff
} from 'lucide-react';

const PRO_PALETTES: SavedPalette[] = [
  { id: 'p1', primary: '#ff0000', secondary: '#ffffff' }, 
  { id: 'p2', primary: '#1a1a1a', secondary: '#00ffcc' }, 
  { id: 'p3', primary: '#ff6600', secondary: '#0033cc' }, 
  { id: 'p4', primary: '#ffee00', secondary: '#000000' }, 
  { id: 'p5', primary: '#ff0077', secondary: '#ffffff' }, 
  { id: 'p6', primary: '#0055ff', secondary: '#ffcc00' }, 
  { id: 'p7', primary: '#ffffff', secondary: '#000000' }, 
  { id: 'p8', primary: '#888888', secondary: '#ff0000' }, 
  { id: 'p9', primary: '#22c55e', secondary: '#1e293b' },
  { id: 'p10', primary: '#8b5cf6', secondary: '#fde047' },
];

interface MaskEditorProps {
  uvImage: string;
  onSave: (maskData: string) => void;
  onClose: () => void;
  initialMask?: string;
}

const MaskEditor: React.FC<MaskEditorProps> = ({ uvImage, onSave, onClose, initialMask }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [brushSize, setBrushSize] = useState(20);
  const [maskMode, setMaskMode] = useState<MaskMode>('prioritize');
  const [isDrawing, setIsDrawing] = useState(false);
  const [opacity, setOpacity] = useState(0.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = uvImage;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      if (initialMask) {
        const maskImg = new Image();
        maskImg.src = initialMask;
        maskImg.onload = () => {
          ctx.drawImage(maskImg, 0, 0);
        };
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    };
  }, [uvImage, initialMask]);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    draw(e);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.beginPath();
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (maskMode === 'prioritize') {
      ctx.strokeStyle = '#00FF00';
      ctx.globalCompositeOperation = 'source-over';
    } else {
      ctx.strokeStyle = '#FF0000';
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const clearMask = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Create a flattened final mask on a black background
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = canvas.width;
    finalCanvas.height = canvas.height;
    const finalCtx = finalCanvas.getContext('2d');
    if (!finalCtx) return;
    
    finalCtx.fillStyle = '#000000';
    finalCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
    finalCtx.drawImage(canvas, 0, 0);
    
    onSave(finalCanvas.toDataURL('image/png'));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-300">
      <div className="w-full max-w-6xl h-full flex flex-col gap-6">
        <div className="flex justify-between items-center bg-zinc-900/50 p-6 rounded-[2rem] border border-white/5 shadow-2xl">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-900/40 ring-1 ring-white/20">
              <Layers2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black uppercase tracking-tight text-white leading-none">UV Mask Modulator</h2>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-[0.2em] mt-1">Zone Management • High Precision Bake Isolation</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
             <button onClick={onClose} className="p-3 bg-white/5 hover:bg-white/10 text-zinc-400 rounded-full transition-all"><X className="w-6 h-6" /></button>
          </div>
        </div>

        <div className="flex-1 flex flex-col md:flex-row gap-6 overflow-hidden">
          <aside className="w-full md:w-[280px] space-y-4 flex flex-col">
            <div className="bg-zinc-900/50 p-6 rounded-[2rem] border border-white/5 flex-1 space-y-8">
              <div className="space-y-4">
                <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest block px-1">Tooling Logic</label>
                <div className="grid grid-cols-1 gap-2">
                  <button 
                    onClick={() => setMaskMode('prioritize')}
                    className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${maskMode === 'prioritize' ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]' : 'bg-black/20 border-white/5 text-zinc-500'}`}
                  >
                    <Brush className="w-5 h-5" />
                    <div className="text-left">
                       <p className="text-[10px] font-black uppercase tracking-widest leading-none">Prioritize</p>
                       <p className="text-[8px] opacity-60 mt-1 font-medium">Focus Graphics Here</p>
                    </div>
                  </button>
                  <button 
                    onClick={() => setMaskMode('exclude')}
                    className={`flex items-center gap-3 p-4 rounded-2xl border transition-all ${maskMode === 'exclude' ? 'bg-red-500/10 border-red-500 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : 'bg-black/20 border-white/5 text-zinc-500'}`}
                  >
                    <Eraser className="w-5 h-5" />
                    <div className="text-left">
                       <p className="text-[10px] font-black uppercase tracking-widest leading-none">Exclude</p>
                       <p className="text-[8px] opacity-60 mt-1 font-medium">No Graphics Zone</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Brush Caliber</label>
                  <span className="text-[10px] font-mono text-blue-500">{brushSize}px</span>
                </div>
                <input 
                  type="range" min="2" max="100" value={brushSize} 
                  onChange={e => setBrushSize(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center px-1">
                  <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Overlay Alpha</label>
                  <span className="text-[10px] font-mono text-blue-500">{Math.round(opacity * 100)}%</span>
                </div>
                <input 
                  type="range" min="0" max="1" step="0.1" value={opacity} 
                  onChange={e => setOpacity(parseFloat(e.target.value))}
                  className="w-full h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>

              <div className="pt-4 border-t border-white/5 space-y-3">
                 <button onClick={clearMask} className="w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/5 hover:bg-white/5 transition-all text-zinc-500">Reset Buffer</button>
              </div>
            </div>

            <button 
              onClick={handleSave}
              className="w-full py-5 bg-blue-600 hover:bg-blue-500 rounded-[1.5rem] font-black uppercase tracking-[0.3em] text-[11px] flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/20 active:scale-95"
            >
              <CheckCircle className="w-4 h-4" /> Finalize Mask
            </button>
          </aside>

          <div className="flex-1 bg-zinc-950 rounded-[3rem] border border-white/5 relative overflow-hidden group shadow-2xl cursor-crosshair">
            <div className="absolute inset-0 uv-grid pointer-events-none opacity-10"></div>
            <img 
              src={uvImage} 
              className="absolute inset-0 w-full h-full object-contain p-8 select-none pointer-events-none" 
            />
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="absolute inset-0 w-full h-full object-contain p-8 touch-none transition-opacity"
              style={{ opacity }}
            />
            <div className="absolute top-6 left-6 flex items-center gap-3 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 z-10">
               <div className={`w-2 h-2 rounded-full animate-pulse ${maskMode === 'prioritize' ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
               <span className="text-[9px] font-black uppercase tracking-[0.2em] text-white">Live Editing Channel</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState<Step>(Step.CONFIG);
  const [referenceImg, setReferenceImg] = useState<string | null>(null);
  const [uvMapImg, setUvMapImg] = useState<string | null>(null);
  const [uvMaskImg, setUvMaskImg] = useState<string | null>(null);
  const [isMaskEditorOpen, setIsMaskEditorOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(STYLE_PRESETS[0].prompt);
  const [qualityMode, setQualityMode] = useState<'standard' | '8k'>('8k');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(STYLE_PRESETS[0].id);
  const [settings, setSettings] = useState<LiverySettings>({
    primaryColor: '#ff0000',
    accentColor: '#ffffff',
    aggression: 80,
    style: STYLE_PRESETS[0].prompt,
    materialFinish: 'glossy',
    detailComplexity: 90,
    neonIntensity: 75,
    neonEnabled: false,
    neonColor: '#00f2ff',
    neonTarget: 'accents',
    uvMask: undefined
  });
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationHistory[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [downloadInfo, setDownloadInfo] = useState<{ quality: string, filename: string } | null>(null);

  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [isAiGenModalOpen, setIsAiGenModalOpen] = useState(false);
  const [aiGenPrompt, setAiGenPrompt] = useState('');
  const [isGeneratingAiImage, setIsGeneratingAiImage] = useState(false);
  const [generatedAiImage, setGeneratedAiImage] = useState<string | null>(null);
  const [aiGenRefImg, setAiGenRefImg] = useState<string | null>(null);

  const referenceInputRef = useRef<HTMLInputElement>(null);
  const uvInputRef = useRef<HTMLInputElement>(null);
  const aiRefInputRef = useRef<HTMLInputElement>(null);
  const toolsMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('flucta_palettes');
    if (stored) {
      setSavedPalettes(JSON.parse(stored));
    }
    
    const startTimeout = setTimeout(() => {
      const interval = setInterval(() => {
        setLoadingProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          const step = Math.random() * 12 + 2; 
          return Math.min(100, prev + step);
        });
      }, 150);

      return () => clearInterval(interval);
    }, 500);

    const handleClickOutside = (event: MouseEvent) => {
      if (toolsMenuRef.current && !toolsMenuRef.current.contains(event.target as Node)) {
        setShowToolsMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      clearTimeout(startTimeout);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (loadingProgress >= 100 && showSplash) {
      const startFade = setTimeout(() => {
        setIsFadingOut(true);
      }, 800);

      const finishSplash = setTimeout(() => {
        setShowSplash(false);
      }, 1600);

      return () => {
        clearTimeout(startFade);
        clearTimeout(finishSplash);
      };
    }
  }, [loadingProgress, showSplash]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'reference' | 'uv' | 'ai_ref') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        if (type === 'reference') setReferenceImg(dataUrl);
        else if (type === 'uv') { setUvMapImg(dataUrl); setUvMaskImg(null); }
        else if (type === 'ai_ref') setAiGenRefImg(dataUrl);
        e.target.value = '';
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!uvMapImg) {
      setError("Please upload a UV template.");
      return;
    }

    const finalStyle = customPrompt.trim();

    if (!finalStyle) {
      setError("Visual directive cannot be empty.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setCurrentStep(Step.GENERATING);

    try {
      const result = await geminiService.generateLivery(
        referenceImg, 
        uvMapImg, 
        finalStyle, 
        settings.materialFinish,
        settings.neonIntensity,
        settings.neonEnabled,
        settings.neonColor,
        settings.neonTarget,
        uvMaskImg
      );
      
      setResultImage(result);
      setHistory(prev => [{
        id: Date.now().toString(),
        timestamp: Date.now(),
        imageUrl: result,
        prompt: finalStyle
      }, ...prev]);
      setCurrentStep(Step.RESULT);
    } catch (err: any) {
      setError(err.message || "Bake failed.");
      setCurrentStep(Step.CONFIG);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAiGenImage = async () => {
    if (!aiGenPrompt.trim() && !aiGenRefImg) return;
    setIsGeneratingAiImage(true);
    try {
      const img = await geminiService.generatePureImage(aiGenPrompt, aiGenRefImg);
      setGeneratedAiImage(img);
    } catch (err) {
      setError("Failed to generate AI inspiration.");
    } finally {
      setIsGeneratingAiImage(false);
    }
  };

  const downloadResult = (quality: string) => {
    if (resultImage) {
      const filename = `FluctaWorks_${quality}_${Date.now()}.png`;
      const link = document.createElement('a');
      link.href = resultImage;
      link.download = filename;
      link.click();
      setDownloadInfo({ quality, filename });
      setTimeout(() => setDownloadInfo(null), 4000);
    }
  };

  const applyPalette = (p: SavedPalette) => {
    setSettings(prev => ({ ...prev, primaryColor: p.primary, accentColor: p.secondary }));
  };

  const saveCurrentPalette = () => {
    const newPalette: SavedPalette = { id: Date.now().toString(), primary: settings.primaryColor, secondary: settings.accentColor };
    const updated = [newPalette, ...savedPalettes].slice(0, 16);
    setSavedPalettes(updated);
    localStorage.setItem('flucta_palettes', JSON.stringify(updated));
  };

  const deletePalette = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = savedPalettes.filter(p => p.id !== id);
    setSavedPalettes(updated);
    localStorage.setItem('flucta_palettes', JSON.stringify(updated));
  };

  if (showSplash) {
    return (
      <div className={`fixed inset-0 bg-[#020202] z-[100] flex flex-col items-center justify-center p-8 overflow-hidden font-sans transition-all duration-700 ease-in-out ${isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'}`}>
        <div className="absolute inset-0 uv-grid opacity-20 pointer-events-none"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 blur-[120px] rounded-full animate-pulse"></div>

        <div className="absolute top-10 left-10 text-[9px] font-mono text-zinc-700 space-y-1 tracking-widest opacity-0 animate-[fade-in_0.5s_ease-out_forwards_0.2s]">
          <p>SYS_STATUS: <span className="text-blue-500 neon-text">READY</span></p>
          <p>BAKE_ENGINE: <span className="text-zinc-500">v2.5.2</span></p>
        </div>

        <div className="relative mb-8 opacity-0 animate-[fade-in-up_0.8s_ease-out_forwards_0.4s]">
          <div className="relative">
            <div className="w-28 h-28 bg-gradient-to-br from-blue-700 to-blue-900 rounded-[1.8rem] flex items-center justify-center shadow-[0_0_50px_rgba(37,99,235,0.4)] ring-1 ring-white/10 overflow-hidden relative group">
               <div className="absolute inset-0 bg-blue-500/20"></div>
               <span className="text-5xl font-black italic text-white animate-[electric-flicker_4s_infinite] relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">F</span>
            </div>
            <div className="absolute -top-3 -right-3 w-9 h-9 bg-[#050505] rounded-full flex items-center justify-center border border-blue-500/50 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)] z-20">
              <Zap className="w-4 h-4 fill-current animate-pulse" />
            </div>
          </div>
        </div>

        <div className="text-center space-y-4 max-w-xl">
          <div className="space-y-0 leading-[0.85] flex flex-col items-center">
            <h1 className="text-5xl md:text-6xl font-black uppercase tracking-[-0.05em] text-white opacity-0 animate-[fade-in-up_0.8s_ease-out_forwards_0.6s] neon-text">
              Flucta
            </h1>
            <h1 className="text-5xl md:text-6xl font-black uppercase tracking-[-0.05em] text-zinc-500 opacity-0 animate-[fade-in-up_0.8s_ease-out_forwards_0.7s]">
              Works
            </h1>
          </div>

          <div className="space-y-0 py-2 opacity-0 animate-[fade-in_1s_ease-out_forwards_1.2s]">
            <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.6em] ml-[0.6em] neon-text">Livery Animation</p>
            <p className="text-blue-500 text-[10px] font-black uppercase tracking-[0.6em] ml-[0.6em] neon-text">Automatic Design</p>
          </div>

          <div className="pt-2 opacity-0 animate-[fade-in_1s_ease-out_forwards_1.5s]">
            <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-[0.3em]">
              System Design By <span className="text-white font-black neon-text-white">Muh Fadil</span>
            </p>
          </div>
        </div>

        <div className="mt-16 w-full max-w-[280px] space-y-3 opacity-0 animate-[fade-in_0.5s_ease-out_forwards_2s]">
          <div className="flex justify-between items-end px-1">
             <p className="text-[9px] text-zinc-500 font-mono uppercase tracking-[0.2em] animate-pulse">
               {loadingProgress < 100 ? 'Calibrating UV Precision...' : 'Sync Complete. Launching Engine...'}
             </p>
             <p className={`text-xs font-mono font-bold ${loadingProgress >= 100 ? 'text-blue-400 neon-text' : 'text-white neon-text-white'}`}>
               {Math.floor(loadingProgress)}%
             </p>
          </div>
          <div className="h-[1.5px] w-full bg-zinc-900/50 rounded-full overflow-hidden border border-white/5">
             <div 
               className="h-full bg-blue-500 transition-all duration-300 shadow-[0_0_12px_rgba(59,130,246,1)]"
               style={{ width: `${loadingProgress}%` }}
             ></div>
          </div>
        </div>

        <div className="mt-10 flex items-center gap-4 opacity-0 animate-[fade-in_1s_ease-out_forwards_2.5s]">
          <div className="flex gap-3">
            <Cpu className="w-3.5 h-3.5 text-zinc-800" />
            <Activity className="w-3.5 h-3.5 text-zinc-800" />
          </div>
          <div className="text-[8px] font-mono text-zinc-800 space-y-0 tracking-widest text-left">
            <p>AUTH_SIG: FAD!L</p>
            <p>LOAD: OPTIMAL</p>
          </div>
        </div>

        <style dangerouslySetInnerHTML={{ __html: `
          .neon-text {
            text-shadow: 0 0 10px rgba(59,130,246,0.8), 0 0 20px rgba(59,130,246,0.3);
          }
          .neon-text-white {
            text-shadow: 0 0 10px rgba(255,255,255,0.5);
          }
          @keyframes electric-flicker {
            0%, 100% { opacity: 1; filter: brightness(1) drop-shadow(0 0 5px rgba(255,255,255,0.5)); }
            5%, 7% { opacity: 0.2; filter: brightness(0.5); }
            8% { opacity: 1; filter: brightness(1.5) drop-shadow(0 0 20px rgba(59,130,246,1)); }
            15% { opacity: 0.8; }
            20% { opacity: 1; filter: brightness(1.2) drop-shadow(0 0 10px rgba(59,130,246,0.8)); }
          }
          @keyframes fade-in-up { 
            from { opacity: 0; transform: translateY(15px); } 
            to { opacity: 1; transform: translateY(0); } 
          }
          @keyframes fade-in { 
            from { opacity: 0; } 
            to { opacity: 1; } 
          }
        `}} />
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-1000 relative">
      <Layout>
        {isMaskEditorOpen && uvMapImg && (
          <MaskEditor 
            uvImage={uvMapImg} 
            initialMask={uvMaskImg || undefined}
            onSave={(mask) => setUvMaskImg(mask)} 
            onClose={() => setIsMaskEditorOpen(false)} 
          />
        )}

        <div className="absolute top-4 right-20 z-[60] flex items-center gap-4 pointer-events-none">
          <div className="relative pointer-events-auto" ref={toolsMenuRef}>
            <button 
              onClick={() => setShowToolsMenu(!showToolsMenu)}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-900/80 backdrop-blur-md border border-white/10 rounded-xl hover:bg-zinc-800 transition-all text-[11px] font-black uppercase tracking-widest text-zinc-300 shadow-xl"
            >
              <Wand2 className="w-4 h-4 text-blue-500" />
              AI Tools
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showToolsMenu ? 'rotate-180' : ''}`} />
            </button>

            {showToolsMenu && (
              <div className="absolute top-full mt-2 right-0 w-64 bg-[#0d0d0d] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 origin-top-right z-[70]">
                <div className="p-2 space-y-1">
                  <button 
                    onClick={() => { setIsAiGenModalOpen(true); setShowToolsMenu(false); }}
                    className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all group"
                  >
                    <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-white">Image Inspiration</p>
                      <p className="text-[9px] text-zinc-500 font-medium">Synthesize reference art</p>
                    </div>
                  </button>
                  <button className="w-full flex items-center gap-3 p-3 hover:bg-white/5 rounded-xl transition-all group opacity-50 cursor-not-allowed">
                    <div className="w-9 h-9 bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-600">
                      <LayoutGrid className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <p className="text-[10px] font-black uppercase tracking-widest text-white">UV Layout Maker</p>
                      <p className="text-[9px] text-zinc-500 font-medium">Coming soon</p>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {isAiGenModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300">
            <div className="w-full max-w-2xl bg-[#080808] border border-white/10 rounded-[2rem] shadow-2xl overflow-hidden flex flex-col relative animate-in zoom-in-95 slide-in-from-bottom-10">
              <div className="absolute top-5 right-5 z-10">
                 <button onClick={() => setIsAiGenModalOpen(false)} className="p-2 bg-white/5 hover:bg-red-500/20 text-zinc-500 hover:text-red-500 rounded-full transition-all">
                    <X className="w-4 h-4" />
                 </button>
              </div>

              <div className="flex flex-col md:flex-row h-full">
                <div className="flex-1 p-6 space-y-5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                       <Sparkles className="w-4 h-4 text-blue-500" />
                       <h2 className="text-lg font-black uppercase tracking-tight text-white">Neural Synthesizer</h2>
                    </div>
                    <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-[0.2em]">Generate style references from thin air</p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[8px] text-zinc-600 uppercase font-black tracking-widest ml-1">Influence Source</label>
                      <div 
                        onClick={() => aiRefInputRef.current?.click()}
                        className={`w-full aspect-[2.5/1] rounded-xl border border-dashed border-white/5 bg-zinc-900/30 flex items-center justify-center cursor-pointer hover:bg-white/5 transition-all overflow-hidden relative group`}
                      >
                        {aiGenRefImg ? (
                          <>
                            <img src={aiGenRefImg} className="w-full h-full object-contain p-2" />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                               <p className="text-[7px] font-black uppercase text-white tracking-[0.2em]">Change</p>
                            </div>
                          </>
                        ) : (
                          <div className="flex flex-col items-center gap-1.5 opacity-20">
                            <Upload className="w-6 h-6" />
                            <span className="text-[7px] font-black uppercase tracking-widest">Optional Influence</span>
                          </div>
                        )}
                        <input ref={aiRefInputRef} type="file" className="hidden" onChange={e => handleFileUpload(e, 'ai_ref')} />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[8px] text-zinc-600 uppercase font-black tracking-widest ml-1">Visualization Directive</label>
                      <textarea 
                        value={aiGenPrompt}
                        onChange={(e) => setAiGenPrompt(e.target.value)}
                        placeholder="Cyberpunk racing pattern, neon circuitry..."
                        className="w-full bg-zinc-900/50 border border-white/10 rounded-xl p-3 text-[10px] text-white min-h-[80px] focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder:text-zinc-700 custom-scrollbar"
                      />
                    </div>

                    <button 
                      onClick={handleAiGenImage}
                      disabled={isGeneratingAiImage || (!aiGenPrompt.trim() && !aiGenRefImg)}
                      className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
                    >
                      {isGeneratingAiImage ? <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Zap className="w-3.5 h-3.5 fill-current" />}
                      Synthesize
                    </button>
                  </div>
                </div>

                <div className="w-full md:w-[260px] bg-zinc-950/50 border-l border-white/5 p-6 flex flex-col items-center justify-center text-center">
                  {isGeneratingAiImage ? (
                    <div className="space-y-3 animate-pulse">
                       <div className="w-44 h-44 bg-blue-500/10 rounded-2xl border border-blue-500/20 flex items-center justify-center">
                          <Activity className="w-10 h-10 text-blue-500/30" />
                       </div>
                       <p className="text-[8px] font-black text-blue-500 uppercase tracking-widest">Imagining...</p>
                    </div>
                  ) : generatedAiImage ? (
                    <div className="space-y-4 animate-in fade-in zoom-in-95">
                       <img src={generatedAiImage} className="w-44 h-44 rounded-2xl object-cover shadow-2xl border border-white/10" />
                       <div className="space-y-2">
                          <button 
                            onClick={() => { setReferenceImg(generatedAiImage); setIsAiGenModalOpen(false); }}
                            className="w-full py-2.5 bg-white text-black rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-blue-400 transition-all flex items-center justify-center gap-1.5"
                          >
                             <CheckCircle className="w-3 h-3" /> Apply Style
                          </button>
                          <button 
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = generatedAiImage;
                              link.download = `Inspiration_${Date.now()}.png`;
                              link.click();
                            }}
                            className="w-full py-2.5 bg-zinc-900 border border-white/10 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-zinc-800 transition-all"
                          >
                             Export Art
                          </button>
                       </div>
                    </div>
                  ) : (
                    <div className="space-y-3 opacity-10">
                       <ImageIcon className="w-16 h-16" />
                       <p className="text-[8px] font-black uppercase tracking-widest">Preview Area</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <aside className="w-full md:w-[360px] border-r border-white/5 flex flex-col bg-[#080808] overflow-y-auto custom-scrollbar z-20 animate-in slide-in-from-left duration-700">
          <div className="p-5 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-blue-500" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">Synthesis Quality Engine</h2>
              </div>
              
              <div className="flex p-1 bg-zinc-900/50 border border-white/5 rounded-xl">
                <button 
                  onClick={() => setQualityMode('standard')}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${qualityMode === 'standard' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
                >
                  Standard
                </button>
                <button 
                  onClick={() => setQualityMode('8k')}
                  className={`flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${qualityMode === '8k' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-400'}`}
                >
                  8K Ultra HD
                </button>
              </div>

              {qualityMode === '8k' && (
                <div className="p-4 bg-blue-500/5 border border-blue-500/20 rounded-xl space-y-2 animate-in fade-in slide-in-from-top-2">
                  <div className="flex items-center gap-2 text-blue-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-black uppercase tracking-widest">8K Super-Resolution Active</span>
                  </div>
                  <p className="text-[9px] text-zinc-500 leading-relaxed font-medium">
                    Optimasi performa tinggi untuk hasil tekstur maksimal tanpa hambatan.
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Settings2 className="w-4 h-4 text-blue-500" />
                  <h2 className="text-[10px] font-black uppercase tracking-[0.2em]">Bake Controls</h2>
                </div>
                <div className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/30 rounded text-[8px] font-black text-blue-400">
                  8K MODE
                </div>
              </div>
              
              <div className="space-y-4">
                <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest block px-1">Material Finish</label>
                <div className="grid grid-cols-2 gap-2">
                  {(['matte', 'satin', 'glossy', 'metallic', 'forged_carbon'] as MaterialFinish[]).map(m => (
                    <button
                      key={m}
                      onClick={() => setSettings({...settings, materialFinish: m})}
                      className={`py-3 px-2 rounded-xl text-[9px] uppercase font-black border transition-all ${
                        settings.materialFinish === m 
                        ? 'border-blue-500 bg-zinc-800 text-blue-400 ring-2 ring-blue-500/50' 
                        : 'border-white/5 text-zinc-600 bg-zinc-900/30 hover:bg-zinc-900/60'
                      } ${m === 'forged_carbon' ? 'col-span-2' : ''}`}
                    >
                      {m.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Zap className={`w-4 h-4 ${settings.neonEnabled ? 'text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.5)]' : 'text-zinc-600'}`} />
                    <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Luminescent Engine</label>
                  </div>
                  <button 
                    onClick={() => setSettings({...settings, neonEnabled: !settings.neonEnabled})}
                    className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest transition-all border ${settings.neonEnabled ? 'bg-blue-500/20 border-blue-500/50 text-blue-400' : 'bg-zinc-900 border-white/5 text-zinc-600'}`}
                  >
                    {settings.neonEnabled ? 'Active' : 'Disabled'}
                  </button>
                </div>

                {settings.neonEnabled && (
                  <div className="space-y-5 p-4 bg-zinc-900/40 rounded-xl border border-white/5 animate-in slide-in-from-top-2">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black uppercase text-zinc-500">Neon Color</span>
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] font-mono text-zinc-500 uppercase">{settings.neonColor}</span>
                          <input 
                            type="color" 
                            value={settings.neonColor} 
                            onChange={e => setSettings({...settings, neonColor: e.target.value})}
                            className="w-6 h-6 rounded cursor-pointer bg-transparent border-none overflow-hidden"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <span className="text-[8px] font-black uppercase text-zinc-500 block">Neon Target Area</span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['outlines', 'accents', 'decals', 'full_flood'] as NeonTarget[]).map(target => (
                          <button
                            key={target}
                            onClick={() => setSettings({...settings, neonTarget: target})}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-[8px] font-black uppercase tracking-tighter transition-all ${settings.neonTarget === target ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-lg' : 'bg-black/20 border-white/5 text-zinc-600 hover:text-zinc-400'}`}
                          >
                            {target === 'outlines' && <Maximize2 className="w-3 h-3" />}
                            {target === 'accents' && <BoxSelect className="w-3 h-3" />}
                            {target === 'decals' && <Type className="w-3 h-3" />}
                            {target === 'full_flood' && <Grip className="w-3 h-3" />}
                            {target.replace('_', ' ')}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-black uppercase text-zinc-500">Glow Intensity</span>
                        <span className="text-[10px] font-mono text-blue-500">{settings.neonIntensity}%</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="100" 
                        value={settings.neonIntensity} 
                        onChange={(e) => setSettings({...settings, neonIntensity: parseInt(e.target.value)})}
                        className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-2 text-zinc-500">
                  <Star className="w-4 h-4 text-blue-500" />
                  <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Style Synthesis Layer</label>
                </div>
                
                <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1 custom-scrollbar">
                  <button
                    onClick={() => { setSelectedPresetId('manual'); setSettings({...settings, style: ''}); setCustomPrompt(''); }}
                    className={`p-3 rounded-xl text-left border transition-all relative group flex flex-col justify-between ${selectedPresetId === 'manual' ? 'border-blue-500 bg-zinc-800 text-blue-400 ring-2 ring-blue-500/50' : 'border-white/5 bg-zinc-900/30 text-zinc-500'}`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[9px] font-black uppercase tracking-widest leading-tight">None (Pure Custom)</span>
                      <Edit3 className="w-3 h-3 opacity-30 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <p className="text-[8px] opacity-60 font-medium">Clear all preset constraints</p>
                  </button>

                  {STYLE_PRESETS.map(p => (
                    <button
                      key={p.id}
                      onClick={() => { 
                        setSettings({...settings, style: p.prompt}); 
                        setSelectedPresetId(p.id);
                        setCustomPrompt(p.prompt); 
                      }}
                      className={`p-3 rounded-xl text-left border transition-all relative group flex flex-col justify-between ${selectedPresetId === p.id ? 'border-blue-500 bg-zinc-800 text-blue-400 ring-2 ring-blue-500/50 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'border-white/5 bg-zinc-900/30 text-zinc-500'}`}
                    >
                      <div className="flex justify-between items-start mb-1">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          {(p.id.includes('hentai') || p.id.includes('18')) && <Flame className="w-2.5 h-2.5 text-red-600 flex-shrink-0" />}
                          {p.id.includes('neon') && <Zap className="w-2.5 h-2.5 text-yellow-500 flex-shrink-0" />}
                          <span className="text-[9px] font-black uppercase tracking-widest truncate leading-tight">{p.label}</span>
                        </div>
                        {selectedPresetId === p.id && (
                          <div className="px-1.5 py-0.5 bg-blue-500 text-[6px] font-black text-white rounded-full animate-pulse">ACTIVE</div>
                        )}
                      </div>
                      <p className="text-[8px] opacity-60 font-medium leading-tight mb-1">{p.description}</p>
                    </button>
                  ))}
                </div>
                
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between px-1">
                    <div className="flex items-center gap-2">
                      <MessageSquarePlus className="w-3 h-3 text-blue-500" />
                      <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Synthesis Directive</label>
                    </div>
                    {selectedPresetId !== 'manual' && (
                      <span className="text-[7px] text-blue-500 font-bold uppercase tracking-tighter bg-blue-500/5 px-1.5 py-0.5 rounded border border-blue-500/20">PRESET LOADED</span>
                    )}
                  </div>
                  <textarea
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder="Enter visual directive or select a preset to begin..."
                    className="w-full bg-black border border-blue-500/20 rounded-xl p-3 text-[10px] text-zinc-400 min-h-[110px] focus:ring-1 focus:ring-blue-500/40 outline-none transition-all shadow-inner custom-scrollbar"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <Palette className="w-4 h-4 text-blue-500" />
                    <label className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Palette Engine</label>
                  </div>
                  <button onClick={saveCurrentPalette} className="text-[8px] text-blue-500 uppercase font-black hover:text-blue-400 transition-colors">Save Palette</button>
                </div>
                
                <div className="flex gap-2 bg-zinc-900/50 p-3 rounded-xl border border-white/5 mb-2">
                  <div className="flex-1 space-y-1">
                     <div className="text-[7px] text-zinc-500 font-black uppercase tracking-widest ml-1 mb-1 text-center">Primary</div>
                    <input type="color" value={settings.primaryColor} onChange={e => setSettings({...settings, primaryColor: e.target.value})} className="h-6 w-full bg-transparent cursor-pointer rounded-lg overflow-hidden border-none p-0" />
                  </div>
                  <div className="flex-1 space-y-1">
                     <div className="text-[7px] text-zinc-500 font-black uppercase tracking-widest ml-1 mb-1 text-center">Accent</div>
                    <input type="color" value={settings.accentColor} onChange={e => setSettings({...settings, accentColor: e.target.value})} className="h-6 w-full bg-transparent cursor-pointer rounded-lg overflow-hidden border-none p-0" />
                  </div>
                </div>

                <div className="grid grid-cols-10 gap-1.5 px-0.5 max-h-24 overflow-y-auto custom-scrollbar">
                  {PRO_PALETTES.map(p => (
                    <button 
                      key={p.id} 
                      onClick={() => applyPalette(p)} 
                      className={`w-5 h-5 rounded-full border border-white/10 overflow-hidden transition-all hover:scale-125 active:scale-90 relative group shadow-lg flex-shrink-0 ${settings.primaryColor === p.primary && settings.accentColor === p.secondary ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-black' : ''}`}
                    >
                      <div className="h-full w-full flex">
                        <div style={{ backgroundColor: p.primary }} className="w-1/2 h-full" />
                        <div style={{ backgroundColor: p.secondary }} className="w-1/2 h-full" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !uvMapImg}
              className="w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-900 rounded-2xl font-black uppercase tracking-[0.3em] text-[11px] flex items-center justify-center gap-3 transition-all shadow-xl shadow-blue-900/10 active:scale-[0.98]"
            >
              {isGenerating ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Zap className="w-4 h-4 fill-current" />}
              Bake Precise Texture
            </button>

            <div className="pt-4 border-t border-white/5">
              <h3 className="text-[9px] text-zinc-600 uppercase font-black mb-4 flex items-center gap-2 tracking-[0.2em]"><History className="w-3 h-3" /> Synthesis History</h3>
               <div className="grid grid-cols-4 gap-2">
                {history.slice(0, 12).map(item => (
                  <div key={item.id} className="aspect-square bg-zinc-900 rounded-lg border border-white/5 overflow-hidden cursor-pointer hover:border-blue-500/40 transition-all hover:scale-105" onClick={() => {setResultImage(item.imageUrl); setCurrentStep(Step.RESULT);}}>
                    <img src={item.imageUrl} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <section className="flex-1 relative bg-[#050505] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-1000">
          <div className="absolute inset-0 uv-grid pointer-events-none z-0"></div>
          
          <div className="flex-1 p-6 relative z-10 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl flex items-center gap-4 animate-in fade-in slide-in-from-top-4 backdrop-blur-md z-[80]">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em]">Core Engine Exception</p>
                  <p className="text-[10px] opacity-80 mt-0.5">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="ml-auto p-2 hover:bg-white/5 rounded-full"><X className="w-4 h-4" /></button>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-1">
                  <ImageIcon className="w-3.5 h-3.5 text-zinc-600" />
                  <span className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.2em]">Style Reference</span>
                </div>
                <div 
                  onClick={() => referenceInputRef.current?.click()}
                  className={`aspect-video rounded-[2.5rem] border-2 border-dashed flex items-center justify-center cursor-pointer transition-all bg-zinc-900/30 backdrop-blur-sm overflow-hidden group ${referenceImg ? 'border-blue-500/30' : 'border-white/5 hover:border-white/10 hover:bg-white/5'}`}
                >
                  {referenceImg ? (
                    <div className="relative w-full h-full group">
                      <img src={referenceImg} className="w-full h-full object-contain p-4 transition-transform group-hover:scale-105" />
                      <button 
                        onClick={(e) => { e.stopPropagation(); setReferenceImg(null); }}
                        className="absolute top-4 right-4 p-2.5 bg-red-500/20 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-xl backdrop-blur-md border border-red-500/20 hover:scale-110"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 opacity-15">
                      <Upload className="w-10 h-10" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Upload Reference</span>
                    </div>
                  )}
                  <input ref={referenceInputRef} type="file" className="hidden" onChange={e => handleFileUpload(e, 'reference')} />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <FileCode className="w-3.5 h-3.5 text-zinc-600" />
                    <span className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.2em]">UV Layout Template</span>
                  </div>
                  {uvMapImg && (
                    <button 
                      onClick={() => setIsMaskEditorOpen(true)}
                      className={`flex items-center gap-2 px-3 py-1 rounded-lg border text-[8px] font-black uppercase tracking-widest transition-all ${uvMaskImg ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-blue-500/10 border-blue-500/50 text-blue-400 hover:bg-blue-500/20'}`}
                    >
                      <Layers2 className="w-3 h-3" />
                      {uvMaskImg ? 'Modulate Mask' : 'Launch Mask Editor'}
                    </button>
                  )}
                </div>
                <div 
                  onClick={() => uvInputRef.current?.click()}
                  className={`aspect-video rounded-[2.5rem] border-2 border-dashed flex items-center justify-center cursor-pointer transition-all bg-zinc-900/30 backdrop-blur-sm overflow-hidden group ${uvMapImg ? 'border-emerald-500/30' : 'border-white/5 hover:border-white/10 hover:bg-white/5'}`}
                >
                  {uvMapImg ? (
                    <div className="relative w-full h-full group">
                      <img src={uvMapImg} className="w-full h-full object-contain p-4 transition-transform group-hover:scale-105" />
                      {uvMaskImg && (
                        <div className="absolute inset-0 p-4 pointer-events-none opacity-40">
                           <img src={uvMaskImg} className="w-full h-full object-contain mix-blend-screen" />
                        </div>
                      )}
                      <button 
                        onClick={(e) => { e.stopPropagation(); setUvMapImg(null); setUvMaskImg(null); }}
                        className="absolute top-4 right-4 p-2.5 bg-red-500/20 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-xl backdrop-blur-md border border-red-500/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-3 opacity-15">
                      <Upload className="w-10 h-10" />
                      <span className="text-[9px] font-black uppercase tracking-widest">Upload Template</span>
                    </div>
                  )}
                  <input ref={uvInputRef} type="file" className="hidden" onChange={e => handleFileUpload(e, 'uv')} />
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col space-y-4 min-h-[500px]">
              <div className="flex justify-between items-center px-1">
                <div className="flex items-center gap-2">
                  <Monitor className="w-4 h-4 text-zinc-600" />
                  <span className="text-[10px] font-black uppercase text-zinc-600 tracking-[0.2em]">Synthesis Render Workspace</span>
                </div>
                {resultImage && (
                  <button onClick={() => downloadResult('8K')} className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-[10px] font-black rounded-xl flex items-center gap-2.5 transition-all shadow-xl active:scale-95 ring-1 ring-blue-400">
                    <Download className="w-4 h-4" /> 8K ULTRA BAKE
                  </button>
                )}
              </div>
              
              <div className="flex-1 bg-zinc-950/40 backdrop-blur-md border border-white/5 rounded-[3rem] relative flex items-center justify-center shadow-2xl overflow-hidden group">
                {isGenerating ? (
                  <div className="text-center space-y-8 relative z-10 px-10 flex flex-col items-center">
                    <div className="relative w-32 h-32 flex items-center justify-center">
                      <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                      <Zap className="w-12 h-12 text-blue-500 animate-[electric-flicker_1.5s_infinite]" />
                    </div>
                    <div className="space-y-3">
                      <p className="text-[14px] font-black uppercase tracking-[0.5em] text-blue-500 animate-pulse">Synthesizing High-Precision Bake</p>
                      <p className="text-[9px] text-zinc-600 uppercase font-black tracking-widest">Resolving sub-pixels • Aligning UV Matrix • Pure Cleanse active</p>
                    </div>
                  </div>
                ) : resultImage ? (
                  <div className="relative w-full h-full p-10 group flex items-center justify-center">
                    <img src={resultImage} className="max-w-full h-full object-contain drop-shadow-[0_20px_60px_rgba(0,0,0,1)] transition-transform duration-700 group-hover:scale-[1.02]" />
                    <button onClick={() => setResultImage(null)} className="absolute top-8 right-8 p-3.5 bg-red-500/20 hover:bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all shadow-xl backdrop-blur-md border border-red-500/20 hover:scale-110">
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-black/80 backdrop-blur-xl border border-white/10 px-8 py-4 rounded-[2rem] flex items-center gap-4 animate-in slide-in-from-bottom-8 shadow-2xl ring-1 ring-emerald-500/30">
                      <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white">Clean Texture Verified</p>
                        <p className="text-[9px] text-zinc-500 font-mono">Cycle completed in high fidelity • 100% registration</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="opacity-5 flex flex-col items-center gap-6 select-none transition-opacity group-hover:opacity-10">
                    <Cpu className="w-32 h-32" />
                    <div className="text-center">
                      <span className="text-[12px] font-black uppercase tracking-[0.8em] block">Ready for Bake</span>
                      <span className="text-[9px] font-mono opacity-50 block mt-2">Initialize parameters to start synthesis</span>
                    </div>
                  </div>
                )}

                {isGenerating && <div className="absolute inset-0 w-full h-1.5 bg-blue-500/40 shadow-[0_0_30px_blue] top-0 animate-[scan_2.5s_linear_infinite] z-20"></div>}
              </div>
            </div>
          </div>
        </section>

        <style dangerouslySetInnerHTML={{ __html: `
          @keyframes scan { 0% { top: -10%; } 100% { top: 110%; } }
          @keyframes electric-flicker {
            0%, 100% { opacity: 1; filter: drop-shadow(0 0 10px rgba(59,130,246,0.8)); }
            10%, 12% { opacity: 0.2; }
            15% { opacity: 1; }
            25%, 26% { opacity: 0.4; filter: drop-shadow(0 0 20px rgba(59,130,246,1)); }
            40% { opacity: 1; }
          }
          .custom-scrollbar::-webkit-scrollbar { width: 4px; }
          .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
          .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.05); border-radius: 10px; }
          .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(59, 130, 246, 0.2); }
        `}} />
      </Layout>
    </div>
  );
};

export default App;
