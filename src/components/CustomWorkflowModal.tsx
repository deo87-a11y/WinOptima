import React, { useState } from 'react';
import { 
  Tv, 
  Sparkles, 
  X, 
  Terminal, 
  Check, 
  Copy, 
  Gamepad2,
  Film,
  Music,
  Box
} from 'lucide-react';

interface CustomWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CustomWorkflowModal: React.FC<CustomWorkflowModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [appName, setAppName] = useState('DaVinci Resolve 19 Studio');
  const [workflowType, setWorkflowType] = useState('8K ProRes Color Grading & Temporal Noise Reduction');
  const [hardwareSpecs, setHardwareSpecs] = useState('Intel Core i9-14900K, 64GB DDR5, NVIDIA RTX 4090 (24GB)');
  const [problem, setProblem] = useState('Occasional timeline stutter and audio buffer crackle during OFX node playback');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleTune = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/gemini/tune-workflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationName: appName,
          workflowType,
          hardwareSpecs,
          currentProblem: problem,
        }),
      });

      const data = await response.json();
      if (data.success && data.data) {
        setResult(data.data);
      }
    } catch (err) {
      console.error('Error tuning workflow:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleApps = [
    { name: 'DaVinci Resolve 19', type: 'Color Grading & RAW Rendering', icon: Film },
    { name: 'Blender 4.2 Cycles', type: '3D Path Tracing & Geometry BVH', icon: Box },
    { name: 'Ableton Live 12', type: 'Low Buffer ASIO Audio Production', icon: Music },
    { name: 'Unreal Engine 5.4', type: 'Lumen / Nanite Real-time Baking', icon: Tv },
    { name: 'Cyberpunk 2077', type: '4K Path Tracing with Frame Gen', icon: Gamepad2 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-slate-900 border border-slate-800 rounded-lg max-w-3xl w-full p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Tv className="w-4 h-4 text-blue-500" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                  Custom Application & Workflow Tuner
                </span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-950 text-blue-400 border border-blue-800 font-bold">
                  GEMINI-3.7-FLASH
                </span>
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                Get precision-crafted Windows kernel, GPU driver, and in-app settings for any creative app or game
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 font-mono">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0">Presets:</span>
          {sampleApps.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setAppName(item.name);
                setWorkflowType(item.type);
              }}
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-slate-950 border border-slate-800 hover:border-slate-700 text-slate-300 transition-all shrink-0 active:scale-95"
            >
              <item.icon className="w-3 h-3 text-blue-400" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleTune} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Target Application (.exe)
              </label>
              <input
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                placeholder="e.g. Premiere Pro, FL Studio, Starfield"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Specific Workflow / Task
              </label>
              <input
                type="text"
                value={workflowType}
                onChange={(e) => setWorkflowType(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                placeholder="e.g. 4K RAW multi-cam, 100+ plugin synth mixing"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Hardware Configuration
              </label>
              <input
                type="text"
                value={hardwareSpecs}
                onChange={(e) => setHardwareSpecs(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                placeholder="e.g. Ryzen 7 7800X3D, RTX 4070 Ti, 32GB RAM"
                required
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 font-mono">
                Current Bottleneck / Issue
              </label>
              <input
                type="text"
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-blue-500 font-mono"
                placeholder="e.g. Frame drops during fast camera pans, VRAM out of memory"
                required
              />
            </div>
          </div>

          <div className="pt-1.5 flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_10px_rgba(37,99,235,0.4)] transition-all active:scale-95 disabled:opacity-50"
            >
              <Sparkles className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Generating Tailored Settings...' : 'Generate Workflow Optimization'}</span>
            </button>
          </div>
        </form>

        {/* AI Result */}
        {result && (
          <div className="bg-slate-950 border border-slate-800 rounded p-3.5 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5 font-mono uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-blue-400" />
                Optimized Configuration for {result.application || appName}
              </span>
              <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-800 px-1.5 py-0.2 rounded">
                {result.expectedOutcome}
              </span>
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
              {result.explanation}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {/* In-app settings */}
              <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                <h4 className="text-[10px] font-bold text-blue-400 uppercase tracking-wider mb-1.5 font-mono">
                  In-App Preferences
                </h4>
                <ul className="space-y-1 text-[11px] text-slate-300 font-sans">
                  {result.recommendedConfig?.inAppSettings?.map((s: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1">
                      <span className="text-blue-400 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Windows OS settings */}
              <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                <h4 className="text-[10px] font-bold text-purple-400 uppercase tracking-wider mb-1.5 font-mono">
                  Windows OS Settings
                </h4>
                <ul className="space-y-1 text-[11px] text-slate-300 font-sans">
                  {result.recommendedConfig?.windowsSettings?.map((s: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1">
                      <span className="text-purple-400 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* GPU Driver settings */}
              <div className="bg-slate-900/80 border border-slate-800 rounded p-2.5">
                <h4 className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1.5 font-mono">
                  GPU Driver Control
                </h4>
                <ul className="space-y-1 text-[11px] text-slate-300 font-sans">
                  {result.recommendedConfig?.gpuDriverSettings?.map((s: string, idx: number) => (
                    <li key={idx} className="flex items-start gap-1">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* PowerShell Script */}
            {result.recommendedConfig?.powershellFixScript && (
              <div className="relative bg-slate-900 border border-slate-800 rounded p-2 font-mono text-[10px] text-blue-300">
                <div className="flex items-center justify-between mb-1 text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">
                  <span className="flex items-center gap-1">
                    <Terminal className="w-3 h-3 text-slate-500" />
                    Bespoke PowerShell Fix Snippet
                  </span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(result.recommendedConfig.powershellFixScript);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="px-1.5 py-0.2 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] flex items-center gap-1 border border-slate-700 active:scale-95 transition-all font-mono"
                  >
                    {copied ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre className="whitespace-pre-wrap">{result.recommendedConfig.powershellFixScript}</pre>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
