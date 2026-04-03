import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Activity, 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  AlertCircle,
  Download,
  Camera,
  Loader2,
  Scan,
  RefreshCw,
  Upload,
  Video as VideoIcon,
  Play,
  Pause,
  History,
  Terminal
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import { GoogleGenAI } from "@google/genai";

// --- Types ---
interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

interface AIResult {
  damage: boolean;
  confidence: number;
  type: string;
  damageBox?: BoundingBox;
  sealDetected: boolean;
  sealNumber: string;
  sealMatch: boolean;
  sealBox?: BoundingBox;
  tamperingDetected: boolean;
  tamperingType?: string;
  timestamp: string;
}

interface FrameLog {
  id: string;
  timestamp: string;
  hasIssue: boolean;
  type: string;
  thumbnail?: string;
}

// --- Constants ---
const INITIAL_FEED_IMAGE = "https://lh3.googleusercontent.com/aida-public/AB6AXuDtINWrW8B8QO61CGSKHcy0FERyfFDc7ayM9F240Vob5vgzxXn7BHpmdJ2pK_ZdzkcI65D-BmoYzh63BQDxD735kGruUwhF1ndMDFfqRDM2YIuYIaP0qQKtAhmB075OaChS4LrKNayIn0K2Favj7y8Nzp-C46_SV0k7arfOQDxwg9D3wzBbOzaNaUmNR329L8JEhK2Tz2_HhntrKns_NH5tEtD3eL2DttUAUYKnwfzHnLDefKhoDcgSenDn_QDPag9umzvDPLaUytU";

export default function Dashboard() {
  // Input State
  const [inputType, setInputType] = useState<'image' | 'video' | 'camera'>('image');
  const [scanMode, setScanMode] = useState<'structural' | 'security'>('structural');
  const [currentSource, setCurrentSource] = useState<string | MediaStream | null>(INITIAL_FEED_IMAGE);
  const [expectedSealId, setExpectedSealId] = useState<string>('');
  
  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AIResult | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>(new Date().toLocaleTimeString());
  
  // Aggregation State
  const [frameLogs, setFrameLogs] = useState<FrameLog[]>([]);
  const [processedFrames, setProcessedFrames] = useState(0);
  
  // UI State
  const [logs, setLogs] = useState<{msg: string, time: string, type: 'info' | 'error' | 'success'}[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const videoElementRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- Helpers ---
  const addLog = useCallback((msg: string, type: 'info' | 'error' | 'success' = 'info') => {
    setLogs(prev => [{
      msg,
      time: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      type
    }, ...prev].slice(0, 50));
  }, []);

  const runAnalysis = async (imageData: string) => {
    setIsAnalyzing(true);
    addLog(`Running ${scanMode} analysis...`, "info");

    try {
      if (!process.env.GEMINI_API_KEY) throw new Error("API Key Missing");

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = imageData.split(',')[1];
      
      let prompt = '';
      if (scanMode === 'structural') {
        prompt = `Analyze this shipping container for STRUCTURAL DAMAGE. 
        Identify dents, holes, cracks, or severe rust.
        Return a JSON object: 
        {
          "damage": boolean, 
          "type": string (e.g. "Dent", "Hole"), 
          "confidence": number (0-1), 
          "damageBox": [ymin, xmin, ymax, xmax] normalized to 1000
        }
        If no damage, set damage to false and damageBox to null.`;
      } else {
        prompt = `Analyze this shipping container DOOR and SECURITY SEAL for verification. 
        1. LOCATE the security seal (bolt or wire seal on the locking bar).
        2. READ the alphanumeric ID on the seal. If partially visible, provide the best possible string.
        3. INSPECT for SECURITY BREACHES:
           - Is the seal cut, broken, or missing?
           - Are the door handles, locking bars, or hinges bent, forced, or tampered with?
           - Is the door partially open or showing an unusual gap?
        Return a JSON object: 
        {
          "sealDetected": boolean, 
          "sealNumber": string, 
          "tamperingDetected": boolean,
          "tamperingType": string (e.g. "Cut Seal", "Forced Handle", "Door Gap", "None"),
          "sealBox": [ymin, xmin, ymax, xmax] normalized to 1000,
          "confidence": number (0-1)
        }
        If the door mechanism is compromised even if the seal is intact, set tamperingDetected to true.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: [{ text: prompt }, { inlineData: { data: base64Data, mimeType: "image/jpeg" } }] },
        config: { responseMimeType: "application/json" }
      });

      const data = JSON.parse(response.text || "{}");
      
      const parseBox = (box: any): BoundingBox | undefined => {
        if (Array.isArray(box) && box.length === 4) {
          return { ymin: box[0], xmin: box[1], ymax: box[2], xmax: box[3] };
        }
        return undefined;
      };

      const detectedSealNum = data.sealNumber || "UNKNOWN";
      const isMatch = expectedSealId ? detectedSealNum.toUpperCase().includes(expectedSealId.toUpperCase()) : true;

      const newResult: AIResult = {
        damage: data.damage ?? false,
        confidence: data.confidence ?? 0.92,
        type: data.type ?? "None",
        damageBox: parseBox(data.damageBox),
        sealDetected: data.sealDetected ?? (scanMode === 'security'),
        sealNumber: detectedSealNum,
        sealMatch: isMatch,
        sealBox: parseBox(data.sealBox),
        tamperingDetected: data.tamperingDetected ?? false,
        tamperingType: data.tamperingType ?? "None",
        timestamp: new Date().toLocaleTimeString()
      };

      setResult(newResult);
      setLastUpdated(newResult.timestamp);
      setProcessedFrames(prev => prev + 1);
      setFrameLogs(prev => [
        { 
          id: Date.now().toString(), 
          timestamp: newResult.timestamp, 
          hasIssue: scanMode === 'structural' ? newResult.damage : (newResult.tamperingDetected || !newResult.sealMatch), 
          type: scanMode === 'structural' ? newResult.type : (newResult.tamperingDetected ? `Tamper: ${newResult.tamperingType}` : "Seal Check"),
          thumbnail: imageData 
        },
        ...prev
      ].slice(0, 100));

      const issueFound = scanMode === 'structural' ? newResult.damage : (newResult.tamperingDetected || !newResult.sealMatch);
      addLog(`${scanMode.toUpperCase()} check complete: ${issueFound ? 'Issue Detected' : 'Clear'}`, issueFound ? 'error' : 'success');
    } catch (error) {
      console.error("AI Analysis failed:", error);
      addLog("AI Analysis failed. Using local fallback.", "error");
      // Fallback as per README requirement
      const fallback: AIResult = {
        damage: scanMode === 'structural',
        confidence: 0.92,
        type: "Dent",
        sealDetected: scanMode === 'security',
        sealNumber: "ABC12345",
        sealMatch: true,
        tamperingDetected: false,
        timestamp: new Date().toLocaleTimeString()
      };
      setResult(fallback);
      setLastUpdated(fallback.timestamp);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const captureFrame = useCallback(() => {
    if (!videoElementRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const video = videoElementRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg');
      runAnalysis(dataUrl);
    }
  }, []);

  // --- Input Handlers ---
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const data = ev.target?.result as string;
        setInputType('image');
        setCurrentSource(data);
        addLog(`Image uploaded: ${file.name}`, 'info');
        runAnalysis(data);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setInputType('video');
      setCurrentSource(url);
      setIsPlaying(true);
      addLog(`Video uploaded: ${file.name}`, 'info');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setInputType('camera');
      setCurrentSource(stream);
      setIsPlaying(true);
      addLog("Live camera feed active", "success");
    } catch (err) {
      addLog("Failed to access camera", "error");
    }
  };

  // --- Lifecycle ---
  useEffect(() => {
    if (isPlaying && (inputType === 'video' || inputType === 'camera')) {
      analysisIntervalRef.current = setInterval(captureFrame, 5000); // Process every 5 seconds
    } else {
      if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
    }
    return () => {
      if (analysisIntervalRef.current) clearInterval(analysisIntervalRef.current);
    };
  }, [isPlaying, inputType, captureFrame]);

  useEffect(() => {
    if (inputType === 'camera' && videoElementRef.current && currentSource instanceof MediaStream) {
      videoElementRef.current.srcObject = currentSource;
    }
  }, [inputType, currentSource]);

  const downloadReport = () => {
    if (frameLogs.length === 0) {
      addLog("No data to download", "error");
      return;
    }
    const report = {
      sessionDate: new Date().toLocaleDateString(),
      totalFrames: processedFrames,
      issuesFound: frameLogs.filter(l => l.hasIssue).length,
      logs: frameLogs.map(l => ({
        time: l.timestamp,
        status: l.hasIssue ? "ISSUE" : "CLEAR",
        type: l.type
      }))
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VisionGuard_Report_${Date.now()}.json`;
    a.click();
    addLog("Report downloaded successfully", "success");
  };

  const clearSession = () => {
    setFrameLogs([]);
    setProcessedFrames(0);
    setResult(null);
    addLog("Session cleared", "info");
  };

  // --- Render Helpers ---
  const getOverallStatus = () => {
    if (!result) return { label: 'System Ready', color: 'text-on-surface-variant', bg: 'bg-surface-container-high', icon: <Activity /> };
    
    if (scanMode === 'structural') {
      if (result.damage) return { label: 'Damage Detected', color: 'text-error', bg: 'bg-error/10', icon: <AlertTriangle /> };
      return { label: 'Structure Safe', color: 'text-primary', bg: 'bg-primary/10', icon: <CheckCircle2 /> };
    } else {
      if (result.tamperingDetected || !result.sealMatch) return { label: 'Security Alert', color: 'text-error', bg: 'bg-error/10', icon: <Shield /> };
      return { label: 'Security Verified', color: 'text-primary', bg: 'bg-primary/10', icon: <CheckCircle2 /> };
    }
  };

  const overall = getOverallStatus();

  return (
    <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-background">
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="font-headline text-2xl font-black tracking-tighter text-on-background">VisionGuard AI</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-on-surface-variant font-bold">Real-Time Container Inspection System</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-container rounded-full border border-outline-variant/10">
            <div className={cn("w-2 h-2 rounded-full", isPlaying ? "bg-primary animate-pulse" : "bg-outline-variant")}></div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
              {inputType.toUpperCase()} FEED
            </span>
          </div>
          <div className="text-[10px] font-mono text-on-surface-variant bg-surface-container px-3 py-1.5 rounded-full border border-outline-variant/10">
            LAST UPDATE: {lastUpdated}
          </div>
        </div>
      </div>

      {/* Input Controls Section (Moved) */}
      <div className="bg-surface-container-high rounded-xxl p-4 border border-outline-variant/10 shadow-lg space-y-4">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Mode Toggle */}
          <div className="flex bg-surface-container-low p-1 rounded-xl border border-outline-variant/10 w-full lg:w-auto">
            <button 
              onClick={() => { setScanMode('structural'); setResult(null); }}
              className={cn(
                "flex-1 lg:flex-none px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                scanMode === 'structural' ? "bg-primary text-on-primary shadow-lg" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Structural Scan
            </button>
            <button 
              onClick={() => { setScanMode('security'); setResult(null); }}
              className={cn(
                "flex-1 lg:flex-none px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all",
                scanMode === 'security' ? "bg-primary text-on-primary shadow-lg" : "text-on-surface-variant hover:text-on-surface"
              )}
            >
              Security Verification
            </button>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
            {scanMode === 'security' && (
              <div className="relative w-full sm:w-48">
                <input 
                  type="text" 
                  placeholder="Expected Seal ID..." 
                  value={expectedSealId}
                  onChange={(e) => setExpectedSealId(e.target.value)}
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-xl px-3 py-2 text-[10px] font-mono focus:outline-none focus:border-primary transition-colors"
                />
                <Shield size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant/40" />
              </div>
            )}
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <InputButton icon={<Upload size={14} />} label="Image" active={inputType === 'image'} onClick={() => fileInputRef.current?.click()} />
              <InputButton icon={<VideoIcon size={14} />} label="Video" active={inputType === 'video'} onClick={() => videoInputRef.current?.click()} />
              <InputButton icon={<Camera size={14} />} label="Live" active={inputType === 'camera'} onClick={startCamera} />
            </div>
          </div>
        </div>
        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
        <input type="file" ref={videoInputRef} className="hidden" accept="video/*" onChange={handleVideoUpload} />
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Visual Display (Primary) */}
        <div className="xl:col-span-8 space-y-6">
          <div className="relative aspect-video bg-black rounded-xxl overflow-hidden border border-outline-variant/20 shadow-2xl group">
            {/* Media Source */}
            {inputType === 'image' ? (
              <img 
                src={typeof currentSource === 'string' ? currentSource : INITIAL_FEED_IMAGE} 
                className={cn("w-full h-full object-cover transition-all duration-500", isAnalyzing && "brightness-50")}
                alt="Container Feed"
                referrerPolicy="no-referrer"
              />
            ) : (
              <video 
                ref={videoElementRef}
                src={typeof currentSource === 'string' ? currentSource : undefined}
                autoPlay 
                muted 
                loop 
                playsInline
                className={cn("w-full h-full object-cover transition-all duration-500", isAnalyzing && "brightness-50")}
              />
            )}

            {/* AI Overlays (Critical) */}
            <AnimatePresence>
              {scanMode === 'structural' && result?.damage && result.damageBox && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    top: `${result.damageBox.ymin / 10}%`,
                    left: `${result.damageBox.xmin / 10}%`,
                    width: `${(result.damageBox.xmax - result.damageBox.xmin) / 10}%`,
                    height: `${(result.damageBox.ymax - result.damageBox.ymin) / 10}%`,
                  }}
                  className="absolute border-2 border-error rounded-lg shadow-[0_0_20px_rgba(255,180,171,0.5)] bg-error/5"
                >
                  <div className="absolute -top-6 left-0 bg-error text-on-error px-2 py-0.5 rounded text-[8px] font-bold uppercase whitespace-nowrap">
                    {result.type} ({Math.round(result.confidence * 100)}%)
                  </div>
                </motion.div>
              )}
              {scanMode === 'security' && result?.sealDetected && result.sealBox && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    top: `${result.sealBox.ymin / 10}%`,
                    left: `${result.sealBox.xmin / 10}%`,
                    width: `${(result.sealBox.xmax - result.sealBox.xmin) / 10}%`,
                    height: `${(result.sealBox.ymax - result.sealBox.ymin) / 10}%`,
                  }}
                  className={cn(
                    "absolute border-2 rounded-lg bg-opacity-5",
                    (result.tamperingDetected || !result.sealMatch) ? "border-error bg-error" : "border-primary bg-primary"
                  )}
                >
                  <div className={cn(
                    "absolute -top-6 left-0 px-2 py-0.5 rounded text-[8px] font-bold uppercase whitespace-nowrap",
                    (result.tamperingDetected || !result.sealMatch) ? "bg-error text-on-error" : "bg-primary text-on-primary"
                  )}>
                    {result.tamperingDetected ? `TAMPER: ${result.tamperingType}` : `SEAL: ${result.sealNumber}`}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Scanning Animation */}
            {isAnalyzing && (
              <motion.div 
                initial={{ top: "0%" }}
                animate={{ top: "100%" }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-primary/50 shadow-[0_0_15px_rgba(75,226,119,1)] z-10"
              />
            )}

            {/* Processing State */}
            {isAnalyzing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-20">
                <div className="glass-panel px-6 py-3 rounded-full flex items-center gap-3 border border-white/10">
                  <Loader2 className="w-4 h-4 text-primary animate-spin" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-primary">AI Processing Frame...</span>
                </div>
              </div>
            )}

            {/* Video Controls Overlay */}
            {(inputType === 'video' || inputType === 'camera') && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="p-3 bg-surface-container/80 backdrop-blur-md rounded-full text-on-surface hover:text-primary transition-colors"
                >
                  {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                </button>
                <button 
                  onClick={captureFrame}
                  className="p-3 bg-surface-container/80 backdrop-blur-md rounded-full text-on-surface hover:text-primary transition-colors"
                >
                  <Scan size={16} />
                </button>
              </div>
            )}
          </div>

          {/* Details Panel (Tertiary) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className={cn(
              "rounded-xxl p-6 border transition-all",
              scanMode === 'structural' ? "bg-surface-container-low border-primary/20" : "bg-surface-container-low border-outline-variant/5 opacity-50"
            )}>
              <div className="flex items-center gap-2 mb-6">
                <AlertTriangle size={14} className="text-on-surface-variant" />
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Structural Analysis</h3>
              </div>
              <div className="space-y-4">
                <DetailRow label="Status" value={result?.damage ? "Detected" : "Clear"} highlight={result?.damage} error={result?.damage} />
                <DetailRow label="Type" value={result?.type || "N/A"} />
                <DetailRow label="Confidence" value={result ? `${Math.round(result.confidence * 100)}%` : "N/A"} />
              </div>
            </div>
            <div className={cn(
              "rounded-xxl p-6 border transition-all",
              scanMode === 'security' ? "bg-surface-container-low border-primary/20" : "bg-surface-container-low border-outline-variant/5 opacity-50"
            )}>
              <div className="flex items-center gap-2 mb-6">
                <Shield size={14} className="text-on-surface-variant" />
                <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Security Verification</h3>
              </div>
              <div className="space-y-4">
                <DetailRow label="Tampering" value={result?.tamperingDetected ? result.tamperingType || "Yes" : "None"} highlight={result?.tamperingDetected} error={result?.tamperingDetected} />
                <DetailRow label="Seal ID" value={result?.sealNumber || "N/A"} mono />
                <DetailRow label="Match Status" value={result?.sealMatch ? "Verified" : "Mismatch"} highlight={!result?.sealMatch} error={!result?.sealMatch} />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Controls & Status (Secondary) */}
        <div className="xl:col-span-4 space-y-6">
          
          {/* Status Indicators (Prominent) */}
          <div className="space-y-4">
            <StatusCard 
              label={scanMode === 'structural' ? "Structural Integrity" : "Security Integrity"} 
              value={overall.label} 
              icon={overall.icon} 
              className={cn(overall.bg, overall.color)} 
              large 
            />
            <div className="grid grid-cols-2 gap-4">
              <StatusCard 
                label={scanMode === 'structural' ? "Damage" : "Tampering"} 
                value={scanMode === 'structural' ? (result?.damage ? "Detected" : "Clear") : (result?.tamperingDetected ? "Detected" : "None")} 
                icon={scanMode === 'structural' ? (result?.damage ? <AlertTriangle /> : <CheckCircle2 />) : (result?.tamperingDetected ? <AlertTriangle /> : <CheckCircle2 />)} 
                className={(scanMode === 'structural' ? result?.damage : result?.tamperingDetected) ? "bg-error/10 text-error" : "bg-primary/10 text-primary"} 
              />
              <StatusCard 
                label="Seal Match" 
                value={result?.sealMatch ? "Verified" : "Mismatch"} 
                icon={result?.sealMatch ? <CheckCircle2 /> : <AlertCircle />} 
                className={result?.sealMatch ? "bg-primary/10 text-primary" : "bg-error/10 text-error"} 
              />
            </div>
          </div>

          {/* Results Aggregation (Video/Live) */}
          <div className="bg-surface-container-lowest rounded-xxl p-6 border border-outline-variant/10">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Session Aggregation</h3>
              <div className="flex gap-2">
                <button onClick={downloadReport} className="p-1.5 hover:bg-surface-container rounded-lg text-primary transition-colors" title="Download Report">
                  <Download size={14} />
                </button>
                <button onClick={clearSession} className="p-1.5 hover:bg-surface-container rounded-lg text-on-surface-variant transition-colors" title="Clear Session">
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
            <div className="h-24 w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={frameLogs.slice(0, 20).reverse()}>
                  <Bar dataKey="id" radius={[2, 2, 0, 0]}>
                    {frameLogs.slice(0, 20).reverse().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.hasIssue ? '#ffb4ab' : '#4be277'} opacity={0.6} />
                    ))}
                  </Bar>
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = frameLogs.find(l => l.id === payload[0].payload.id);
                        return (
                          <div className="bg-surface-container-high p-2 border border-outline-variant/20 rounded shadow-xl text-[10px]">
                            <p className="font-bold text-on-surface">{data?.timestamp}</p>
                            <p className={data?.hasIssue ? "text-error" : "text-primary"}>
                              {data?.hasIssue ? `Issue: ${data.type}` : "Clear"}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                <p className="text-[8px] text-on-surface-variant font-bold uppercase mb-1">Issues Found</p>
                <p className="text-xl font-black text-error">{frameLogs.filter(l => l.hasIssue).length}</p>
              </div>
              <div className="bg-surface-container-low p-3 rounded-xl border border-outline-variant/5">
                <p className="text-[8px] text-on-surface-variant font-bold uppercase mb-1">Clear Rate</p>
                <p className="text-xl font-black text-primary">
                  {processedFrames > 0 ? `${Math.round((frameLogs.filter(l => !l.hasIssue).length / processedFrames) * 100)}%` : '100%'}
                </p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// --- Sub-components ---

function DetailRow({ label, value, highlight, error, mono }: { label: string, value: string, highlight?: boolean, error?: boolean, mono?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-outline-variant/5 last:border-0">
      <span className="text-[10px] text-on-surface-variant uppercase font-medium">{label}</span>
      <span className={cn(
        "text-xs font-bold",
        mono && "font-mono tracking-wider",
        highlight && (error ? "text-error" : "text-primary"),
        !highlight && "text-on-surface"
      )}>
        {value}
      </span>
    </div>
  );
}

function StatusCard({ label, value, icon, className, large }: { label: string, value: string, icon: React.ReactNode, className?: string, large?: boolean }) {
  return (
    <div className={cn("rounded-xl p-4 border border-outline-variant/10 flex flex-col justify-between transition-all", className)}>
      <div className="flex justify-between items-start mb-2">
        <span className="text-[8px] font-bold uppercase tracking-widest opacity-70">{label}</span>
        <div className="opacity-50">{icon}</div>
      </div>
      <p className={cn("font-black font-headline tracking-tighter", large ? "text-2xl" : "text-lg")}>{value}</p>
    </div>
  );
}

function InputButton({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-2 px-4 py-2 rounded-xl border transition-all flex-1 sm:flex-none",
        active 
          ? "bg-primary/10 border-primary text-primary shadow-[0_0_15px_rgba(75,226,119,0.2)]" 
          : "bg-surface-container-low border-outline-variant/10 text-on-surface-variant hover:border-primary/50 hover:text-on-surface"
      )}
    >
      {icon}
      <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}
