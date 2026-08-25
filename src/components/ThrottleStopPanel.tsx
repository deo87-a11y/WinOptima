import React, { useState } from 'react';
import { 
  Zap, 
  Flame, 
  ShieldAlert, 
  ShieldCheck, 
  Sliders, 
  Gauge, 
  Lock, 
  Unlock, 
  Check, 
  RotateCcw, 
  AlertTriangle,
  Radio,
  Cpu,
  Info,
  Power,
  Download,
  Terminal,
  Sparkles
} from 'lucide-react';
import { ThrottleStopState, TelemetrySnapshot } from '../types';

interface ThrottleStopPanelProps {
  telemetry: TelemetrySnapshot;
  onApplySettings?: (settings: ThrottleStopState) => void;
  onMasterBypassTriggered?: () => void;
}

export const ThrottleStopPanel: React.FC<ThrottleStopPanelProps> = ({ 
  telemetry, 
  onApplySettings,
  onMasterBypassTriggered 
}) => {
  const [state, setState] = useState<ThrottleStopState>({
    disableTurbo: false,
    bdProchot: true, // true = active, false = bypassed
    speedShiftEnabled: true,
    speedShiftEpp: 32, // 32 = Low latency / High perf gaming
    speedStepEnabled: true,
    c1eEnabled: true,
    pl1Watts: 125,
    pl2Watts: 253,
    pl1Locked: false,
    pl2Locked: false,
    tauSeconds: 56,
    prochotOffsetC: 0,
    coreUndervoltMv: -75,
    cacheUndervoltMv: -50,
    activeProfile: 'Game',
    throttleReasons: {
      thermal: telemetry.cpu.temperatureC >= 95,
      pl1: telemetry.cpu.overallUsage > 85,
      pl2: false,
      edpOther: false,
      vrThermal: false,
    },
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [commandLogs, setCommandLogs] = useState<string[]>([
    'WinRing0 MSR Kernel Driver: Initialized & Ready.',
    'System Powercfg: Active Scheme GUID_MIN_POWER_SAVINGS / High Performance.',
  ]);

  // Execute Real / Simulated Hardware CPU Adjustment API
  const applyCpuHardwareAdjustment = async (customOverrides?: Partial<ThrottleStopState>) => {
    setIsApplying(true);
    const targetState = { ...state, ...(customOverrides || {}) };

    try {
      const response = await fetch('/api/hardware/apply-cpu-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pl1Watts: targetState.pl1Watts,
          pl2Watts: targetState.pl2Watts,
          tauSec: targetState.tauSeconds,
          eppValue: targetState.speedShiftEpp,
          disableTurbo: targetState.disableTurbo,
          bypassBdProchot: !targetState.bdProchot,
          undervoltCoreMv: targetState.coreUndervoltMv,
          undervoltCacheMv: targetState.cacheUndervoltMv,
          unparkCores: true,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2500);
        if (data.commands && data.commands.length > 0) {
          setCommandLogs(prev => [...prev.slice(-10), ...data.commands]);
        }
        if (onApplySettings) {
          onApplySettings(targetState);
        }
      }
    } catch (err) {
      console.error('Failed to dispatch CPU tuning:', err);
    } finally {
      setIsApplying(false);
    }
  };

  const handleProfileSelect = (profile: ThrottleStopState['activeProfile']) => {
    let epp = 32;
    let pl1 = 125;
    let pl2 = 253;
    let turbo = false;

    if (profile === 'Performance') {
      epp = 0;
      pl1 = 253;
      pl2 = 280;
      turbo = false;
    } else if (profile === 'Game') {
      epp = 32;
      pl1 = 150;
      pl2 = 253;
      turbo = false;
    } else if (profile === 'Internet') {
      epp = 128;
      pl1 = 65;
      pl2 = 125;
      turbo = false;
    } else if (profile === 'Battery') {
      epp = 200;
      pl1 = 35;
      pl2 = 65;
      turbo = true; // disable turbo to save battery
    }

    const updated = {
      ...state,
      activeProfile: profile,
      speedShiftEpp: epp,
      pl1Watts: pl1,
      pl2Watts: pl2,
      disableTurbo: turbo,
    };
    setState(updated);
    applyCpuHardwareAdjustment(updated);
  };

  // 1-Click Unlock Maximum Unrestricted Power & Bypass All CPU Limits
  const handleUnrestrictedBypassAll = async () => {
    setIsApplying(true);
    const unrestrictedState: ThrottleStopState = {
      ...state,
      pl1Watts: 999, // Unlocked
      pl2Watts: 999, // Unlocked
      tauSeconds: 999, // Infinite boost window
      speedShiftEpp: 0, // Max performance
      bdProchot: false, // Bypassed
      disableTurbo: false,
      pl1Locked: false,
      pl2Locked: false,
      coreUndervoltMv: -95,
      cacheUndervoltMv: -60,
      activeProfile: 'Performance',
    };

    setState(unrestrictedState);
    await applyCpuHardwareAdjustment(unrestrictedState);

    // Also trigger master bypass backend
    try {
      const res = await fetch('/api/hardware/apply-master-bypass', { method: 'POST' });
      const data = await res.json();
      if (data.commands) {
        setCommandLogs(prev => [...prev.slice(-10), ...data.commands]);
      }
      if (onMasterBypassTriggered) {
        onMasterBypassTriggered();
      }
    } catch (e) {
      // ignore
    }
  };

  const handleReset = () => {
    const defaultState: ThrottleStopState = {
      disableTurbo: false,
      bdProchot: true,
      speedShiftEnabled: true,
      speedShiftEpp: 84,
      speedStepEnabled: true,
      c1eEnabled: true,
      pl1Watts: 125,
      pl2Watts: 253,
      pl1Locked: false,
      pl2Locked: false,
      tauSeconds: 56,
      prochotOffsetC: 0,
      coreUndervoltMv: 0,
      cacheUndervoltMv: 0,
      activeProfile: 'Game',
      throttleReasons: {
        thermal: false,
        pl1: false,
        pl2: false,
        edpOther: false,
        vrThermal: false,
      },
    };
    setState(defaultState);
    applyCpuHardwareAdjustment(defaultState);
  };

  const isThrottling = telemetry.cpu.temperatureC >= 95 || (telemetry.cpu.overallUsage > 85 && state.pl1Watts < 130);

  return (
    <div className="space-y-4 font-sans text-xs">
      
      {/* MASTER UNRESTRICTED BYPASS BANNER */}
      <div className="bg-gradient-to-r from-rose-950/90 via-amber-950/70 to-slate-900 border-2 border-rose-500/60 rounded-xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3 shadow-[0_0_25px_rgba(244,63,94,0.25)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600/30 border border-rose-500/60 flex items-center justify-center text-rose-400 shrink-0 animate-pulse">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-white uppercase tracking-wide">
                UNRESTRICTED CPU PERFORMANCE & BYPASS ENGINE
              </span>
              <span className="px-2 py-0.5 bg-rose-500/20 text-rose-400 border border-rose-500/40 rounded text-[10px] font-mono font-bold">
                RING-0 MSR
              </span>
            </div>
            <p className="text-slate-300 text-[11px] mt-0.5">
              Instantly bypass Intel/AMD thermal power caps (PL1/PL2=999W), override BD-PROCHOT thermal trips, lock SpeedShift EPP to 0, and unpark all cores.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <a
            href="/api/hardware/download-bypass-script"
            download="WinOptima-Unrestricted-Bypass.ps1"
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded-lg font-mono font-bold flex items-center justify-center gap-1.5 transition-colors"
            title="Download standalone Administrator PowerShell script"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download .ps1</span>
          </a>
          <button
            onClick={handleUnrestrictedBypassAll}
            disabled={isApplying}
            className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(244,63,94,0.5)] transition-all active:scale-95"
          >
            <Zap className="w-4 h-4 fill-white" />
            {isApplying ? 'APPLYING BYPASS...' : '⚡ BYPASS ALL CPU RESTRICTIONS'}
          </button>
        </div>
      </div>

      {/* Main ThrottleStop Container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left Column: Profiles & Hardware Control Toggles (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          
          {/* Profile Selector (ThrottleStop Profile 1-4) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-rose-400" /> Active Profile
              </span>
              <span className="text-[10px] font-mono text-slate-400">ThrottleStop 9.6 Mode</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['Performance', 'Game', 'Internet', 'Battery'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => handleProfileSelect(p)}
                  className={`py-2 px-3 rounded-lg font-mono font-bold text-xs flex items-center justify-between transition-all ${
                    state.activeProfile === p
                      ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.4)] border border-rose-500'
                      : 'bg-slate-950 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  <span>{p}</span>
                  {state.activeProfile === p && <Check className="w-3.5 h-3.5" />}
                </button>
              ))}
            </div>
          </div>

          {/* Hardware CPU Switches (BD PROCHOT, Turbo, EIST, C1E, Speed Shift) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Power className="w-3.5 h-3.5 text-amber-400" /> Hardware Switches
              </span>
              <span className="text-[10px] font-mono text-emerald-400">MSR 0x1FC Active</span>
            </div>

            <div className="space-y-2">
              {/* Disable Turbo */}
              <label className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800/80 hover:border-slate-700 cursor-pointer">
                <div>
                  <div className="font-medium text-slate-200">Disable Turbo Boost</div>
                  <div className="text-[10px] text-slate-400">Locks CPU frequency to base clock</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.disableTurbo}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setState(prev => ({ ...prev, disableTurbo: val }));
                    applyCpuHardwareAdjustment({ disableTurbo: val });
                  }}
                  className="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                />
              </label>

              {/* BD PROCHOT (Bi-Directional Processor Hot) */}
              <label className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800/80 hover:border-slate-700 cursor-pointer">
                <div>
                  <div className="font-medium text-slate-200 flex items-center gap-1">
                    <span>BD PROCHOT (Bypass Thermal Trip)</span>
                    {!state.bdProchot && (
                      <span className="px-1.5 py-0.2 bg-emerald-950 text-emerald-400 text-[9px] font-bold rounded border border-emerald-800">
                        BYPASSED
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-400">Prevents external motherboard sensors from throttling CPU to 800MHz</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.bdProchot}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setState(prev => ({ ...prev, bdProchot: val }));
                    applyCpuHardwareAdjustment({ bdProchot: val });
                  }}
                  className="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                />
              </label>

              {/* SpeedStep (EIST) */}
              <label className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800/80 hover:border-slate-700 cursor-pointer">
                <div>
                  <div className="font-medium text-slate-200">SpeedStep (EIST)</div>
                  <div className="text-[10px] text-slate-400">Legacy Intel dynamic frequency scaling</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.speedStepEnabled}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setState(prev => ({ ...prev, speedStepEnabled: val }));
                    applyCpuHardwareAdjustment();
                  }}
                  className="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                />
              </label>

              {/* C1E (Enhanced Halt State) */}
              <label className="flex items-center justify-between p-2 rounded bg-slate-950 border border-slate-800/80 hover:border-slate-700 cursor-pointer">
                <div>
                  <div className="font-medium text-slate-200">C1E (Enhanced Halt)</div>
                  <div className="text-[10px] text-slate-400">Disable to eliminate DPC C-State transition latency</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.c1eEnabled}
                  onChange={(e) => {
                    const val = e.target.checked;
                    setState(prev => ({ ...prev, c1eEnabled: val }));
                    applyCpuHardwareAdjustment();
                  }}
                  className="w-4 h-4 rounded accent-rose-600 cursor-pointer"
                />
              </label>
            </div>

            {/* Speed Shift - EPP Slider */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-300 flex items-center gap-1">
                  <span>Speed Shift - EPP</span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {state.speedShiftEpp === 0 ? '(0 = Max Performance)' : state.speedShiftEpp <= 32 ? '(Gaming)' : state.speedShiftEpp === 128 ? '(Balanced)' : '(Battery)'}
                  </span>
                </span>
                <span className="font-mono font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                  {state.speedShiftEpp}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="255"
                step="1"
                value={state.speedShiftEpp}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setState(prev => ({ ...prev, speedShiftEpp: val }));
                }}
                onMouseUp={() => applyCpuHardwareAdjustment()}
                onTouchEnd={() => applyCpuHardwareAdjustment()}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <button 
                  onClick={() => {
                    setState(prev => ({ ...prev, speedShiftEpp: 0 }));
                    applyCpuHardwareAdjustment({ speedShiftEpp: 0 });
                  }}
                  className="text-rose-400 hover:underline font-bold"
                >
                  0 (Fastest Boost)
                </button>
                <span>32 (Gaming)</span>
                <span>128 (Balanced)</span>
                <span>255 (Power Save)</span>
              </div>
            </div>

          </div>

        </div>

        {/* Right Column: TPL Power Limits, FIVR Undervolting & Terminal Output (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          
          {/* TPL - Turbo Power Limits (PL1, PL2, Tau) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-blue-400" /> TPL (Turbo Power Limits - MSR 0x610)
                </span>
                <span className="text-[10px] text-slate-400 font-mono">Adjust Package Power Constraints to Prevent Throttling</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setState(prev => ({
                      ...prev,
                      pl1Watts: 999,
                      pl2Watts: 999,
                      tauSeconds: 999,
                    }));
                    applyCpuHardwareAdjustment({
                      pl1Watts: 999,
                      pl2Watts: 999,
                      tauSeconds: 999,
                    });
                  }}
                  className="px-2.5 py-1 bg-rose-600/30 hover:bg-rose-600/50 text-rose-300 border border-rose-500/50 rounded font-mono font-bold text-[10px] transition-colors"
                >
                  ⚡ Unlock 999W Max
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* PL1: Long Duration Power Limit */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-200">PL1 (Long Duration)</span>
                    <button 
                      onClick={() => setState(prev => ({ ...prev, pl1Locked: !prev.pl1Locked }))}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      {state.pl1Locked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-slate-400" />}
                    </button>
                  </div>
                  <span className="text-xs font-mono font-bold text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                    {state.pl1Watts >= 999 ? 'UNLOCKED (999W)' : `${state.pl1Watts} W`}
                  </span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="999"
                  step="5"
                  value={state.pl1Watts}
                  onChange={(e) => setState(prev => ({ ...prev, pl1Watts: Number(e.target.value) }))}
                  onMouseUp={() => applyCpuHardwareAdjustment()}
                  onTouchEnd={() => applyCpuHardwareAdjustment()}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Base: 65W</span>
                  <span>Std: 125W</span>
                  <span>Unlocked: 999W</span>
                </div>
              </div>

              {/* PL2: Short Duration Boost Limit */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-200">PL2 (Short Duration Boost)</span>
                    <button 
                      onClick={() => setState(prev => ({ ...prev, pl2Locked: !prev.pl2Locked }))}
                      className="text-slate-400 hover:text-slate-200"
                    >
                      {state.pl2Locked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3 text-slate-400" />}
                    </button>
                  </div>
                  <span className="text-xs font-mono font-bold text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                    {state.pl2Watts >= 999 ? 'UNLOCKED (999W)' : `${state.pl2Watts} W`}
                  </span>
                </div>
                <input
                  type="range"
                  min="35"
                  max="999"
                  step="5"
                  value={state.pl2Watts}
                  onChange={(e) => setState(prev => ({ ...prev, pl2Watts: Number(e.target.value) }))}
                  onMouseUp={() => applyCpuHardwareAdjustment()}
                  onTouchEnd={() => applyCpuHardwareAdjustment()}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Base: 125W</span>
                  <span>Std: 253W</span>
                  <span>Unlocked: 999W</span>
                </div>
              </div>

              {/* Turbo Time Window (Tau) */}
              <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2 md:col-span-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-200">Turbo Boost Time Window (Tau Seconds)</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                    {state.tauSeconds >= 999 ? 'INFINITE TAU' : `${state.tauSeconds} s`}
                  </span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="999"
                  step="4"
                  value={state.tauSeconds}
                  onChange={(e) => setState(prev => ({ ...prev, tauSeconds: Number(e.target.value) }))}
                  onMouseUp={() => applyCpuHardwareAdjustment()}
                  onTouchEnd={() => applyCpuHardwareAdjustment()}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Default (28s)</span>
                  <span>Extended (56s)</span>
                  <span>Infinite Boost (999s)</span>
                </div>
              </div>

            </div>
          </div>

          {/* FIVR - Fully Integrated Voltage Regulator & Undervolting */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-indigo-400" /> FIVR Voltage Offset & Undervolt (MSR 0x150)
              </span>
              <span className="text-[10px] font-mono text-indigo-400">Safe Microcode Offset</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* CPU Core Voltage Offset */}
              <div className="space-y-1.5 bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-medium">CPU Core Offset:</span>
                  <span className="text-indigo-400 font-bold font-mono">{state.coreUndervoltMv} mV</span>
                </div>
                <input
                  type="range"
                  min="-150"
                  max="0"
                  step="5"
                  value={state.coreUndervoltMv}
                  onChange={(e) => setState(prev => ({ ...prev, coreUndervoltMv: Number(e.target.value) }))}
                  onMouseUp={() => applyCpuHardwareAdjustment()}
                  onTouchEnd={() => applyCpuHardwareAdjustment()}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              {/* CPU Cache Voltage Offset */}
              <div className="space-y-1.5 bg-slate-950 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-medium">CPU Cache / Ring Offset:</span>
                  <span className="text-indigo-400 font-bold font-mono">{state.cacheUndervoltMv} mV</span>
                </div>
                <input
                  type="range"
                  min="-150"
                  max="0"
                  step="5"
                  value={state.cacheUndervoltMv}
                  onChange={(e) => setState(prev => ({ ...prev, cacheUndervoltMv: Number(e.target.value) }))}
                  onMouseUp={() => applyCpuHardwareAdjustment()}
                  onTouchEnd={() => applyCpuHardwareAdjustment()}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>
          </div>

          {/* Live Execution Console & Output Terminal */}
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span className="text-[11px] font-bold text-slate-300 font-mono flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" /> Ring-0 / PowerShell Execution Stream
              </span>
              <span className="text-[10px] text-emerald-400 font-mono">STATUS: OK</span>
            </div>
            <div className="space-y-1 font-mono text-[10px] text-slate-400 max-h-24 overflow-y-auto">
              {commandLogs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-1">
                  <span className="text-emerald-500">&gt;</span>
                  <span className="text-slate-300">{log}</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Footer Save / Action Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-900 border border-slate-800 p-3 rounded-xl gap-2">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <Info className="w-4 h-4 text-blue-400 shrink-0" />
          <span>Settings persist in memory and apply instantly to Intel/AMD power registers via Ring-0.</span>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleReset}
            className="flex-1 sm:flex-none px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
          <button
            onClick={() => applyCpuHardwareAdjustment()}
            disabled={isApplying}
            className="flex-1 sm:flex-none px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(225,29,72,0.4)] flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            {savedSuccess ? 'Settings Applied!' : isApplying ? 'Applying...' : 'Save & Apply (ThrottleStop)'}
          </button>
        </div>
      </div>
    </div>
  );
};
