import React, { useState } from 'react';
import { 
  Activity, 
  Sparkles, 
  Tv, 
  Cpu, 
  Gamepad2, 
  Film, 
  Music, 
  Box, 
  Radio, 
  Sliders, 
  Play, 
  Pause,
  Zap,
  Flame,
  Check,
  Download
} from 'lucide-react';
import { WorkloadPreset } from '../types';

interface HeaderProps {
  presets: WorkloadPreset[];
  activePreset: WorkloadPreset;
  onSelectPreset: (preset: WorkloadPreset) => void;
  isRealAgentConnected: boolean;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onRunAiDiagnostic: () => void;
  isAiLoading: boolean;
  onOpenOptimizations: () => void;
  onOpenAgentModal: () => void;
  onOpenCustomWorkflow: () => void;
  onMasterBypass?: () => void;
  spikeCount: number;
  cpuTemp?: number;
  cpuUsage?: number;
}

export const Header: React.FC<HeaderProps> = ({
  presets,
  activePreset,
  onSelectPreset,
  isRealAgentConnected,
  isSimulating,
  onToggleSimulation,
  onRunAiDiagnostic,
  isAiLoading,
  onOpenOptimizations,
  onOpenAgentModal,
  onOpenCustomWorkflow,
  onMasterBypass,
  spikeCount,
  cpuTemp = 42,
  cpuUsage = 38,
}) => {
  const [isBypassApplied, setIsBypassApplied] = useState(false);
  const [isTriggeringBypass, setIsTriggeringBypass] = useState(false);

  const handleMasterBypassClick = async () => {
    setIsTriggeringBypass(true);
    try {
      await fetch('/api/hardware/apply-master-bypass', { method: 'POST' });
      setIsBypassApplied(true);
      if (onMasterBypass) onMasterBypass();
      setTimeout(() => setIsBypassApplied(false), 3500);
    } catch (e) {
      console.error('Master bypass error:', e);
    } finally {
      setIsTriggeringBypass(false);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#0A0A0B]/95 backdrop-blur-md border-b border-slate-800 px-3 lg:px-6 py-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        
        {/* Brand & Version Badge */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)] shrink-0">
            <Flame className="w-5 h-5 text-white" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-base tracking-tight text-white">
              WINOPTIMA <span className="text-rose-500">PRO SUITE</span>
            </span>
            <div className="px-2 py-0.5 bg-rose-950/60 border border-rose-800/80 rounded text-[10px] font-mono text-rose-300 font-bold">
              UNRESTRICTED
            </div>
          </div>
        </div>

        {/* Dense Telemetry Status HUD */}
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 justify-between w-full md:w-auto">
          
          <div className="flex items-center gap-3 sm:gap-4">
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Core Temp</span>
              <span className={`text-xs sm:text-sm font-mono font-bold ${cpuTemp >= 85 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {cpuTemp}°C
              </span>
            </div>
            
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">System Load</span>
              <span className="text-xs sm:text-sm font-mono text-blue-400 font-bold">{cpuUsage}%</span>
            </div>

            <div className="h-6 w-[1px] bg-slate-800 hidden sm:block"></div>

            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></div>
              <span className="text-[11px] font-bold text-white uppercase tracking-wider">
                {isRealAgentConnected ? 'Live Host' : 'Tuner Ready'}
              </span>
            </div>
          </div>

          <div className="h-6 w-[1px] bg-slate-800 hidden md:block"></div>

          {/* Preset Profile & Action Group */}
          <div className="flex items-center gap-1.5 flex-wrap">
            
            {/* 1-CLICK MASTER UNRESTRICTED BYPASS BUTTON */}
            <button
              onClick={handleMasterBypassClick}
              disabled={isTriggeringBypass}
              className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_15px_rgba(244,63,94,0.5)] active:scale-95 animate-pulse"
              title="Instantly unlock PL1/PL2 power caps, bypass BD-PROCHOT, lock SpeedShift EPP to 0, unlock GPU 130% TDP, and enforce 0.500ms Timer"
            >
              <Zap className="w-3.5 h-3.5 fill-white" />
              <span>{isBypassApplied ? 'RESTRICTIONS BYPASSED!' : isTriggeringBypass ? 'APPLYING...' : '⚡ BYPASS RESTRICTIONS'}</span>
            </button>

            {/* Workload Profile Dropdown */}
            <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-lg p-0.5">
              <select
                value={activePreset.id}
                onChange={(e) => {
                  const found = presets.find(p => p.id === e.target.value);
                  if (found) onSelectPreset(found);
                }}
                className="bg-slate-950 text-slate-200 text-xs font-medium rounded px-2 py-1 border border-slate-800 focus:outline-none focus:border-blue-500 cursor-pointer font-sans"
              >
                {presets.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <button
                onClick={onToggleSimulation}
                title={isSimulating ? "Pause live simulation" : "Resume live simulation"}
                className={`ml-1 p-1 rounded text-xs flex items-center transition-all ${
                  isSimulating 
                    ? 'bg-slate-800 text-blue-400 hover:bg-slate-700' 
                    : 'bg-amber-950/60 text-amber-300 border border-amber-800/80 hover:bg-amber-900'
                }`}
              >
                {isSimulating ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
              </button>
            </div>

            {/* AI Diagnostic Trigger */}
            <button
              onClick={onRunAiDiagnostic}
              disabled={isAiLoading}
              className="flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider rounded transition-all shadow-[0_0_10px_rgba(37,99,235,0.4)] active:scale-95 disabled:opacity-50"
            >
              <Sparkles className={`w-3 h-3 ${isAiLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">{isAiLoading ? 'Analyzing' : 'AI Diagnostic'}</span>
              {spikeCount > 0 && (
                <span className="ml-0.5 px-1 py-0.2 rounded-full bg-rose-500 text-white text-[9px] font-mono font-bold">
                  {spikeCount}
                </span>
              )}
            </button>

            {/* Tuning Suite Button */}
            <button
              onClick={onOpenOptimizations}
              className="flex items-center gap-1 px-2.5 py-1 bg-slate-900/90 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded text-xs font-semibold uppercase tracking-wider transition-all active:scale-95"
            >
              <Sliders className="w-3 h-3 text-blue-400" />
              <span className="hidden sm:inline">Kernel</span>
            </button>

            {/* Host PC Agent Modal */}
            <button
              onClick={onOpenAgentModal}
              className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold uppercase tracking-wider border transition-all active:scale-95 ${
                isRealAgentConnected 
                  ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.3)]' 
                  : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
              }`}
            >
              <Radio className="w-3 h-3 text-emerald-400" />
              <span className="hidden sm:inline">{isRealAgentConnected ? 'Live Host' : 'Host Agent'}</span>
            </button>

          </div>

        </div>

      </div>
    </header>
  );
};
