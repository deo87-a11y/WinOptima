import React, { useState } from 'react';
import { 
  Tv, 
  Flame, 
  Zap, 
  Gauge, 
  Sliders, 
  Link, 
  Unlink, 
  Lock, 
  Unlock, 
  RotateCcw, 
  Check, 
  Wind, 
  ShieldAlert, 
  Activity,
  Save,
  Power,
  Terminal,
  Download,
  Sparkles
} from 'lucide-react';
import { AfterburnerState, TelemetrySnapshot } from '../types';

interface AfterburnerPanelProps {
  telemetry: TelemetrySnapshot;
  onApplySettings?: (settings: AfterburnerState) => void;
  onMasterBypassTriggered?: () => void;
}

export const AfterburnerPanel: React.FC<AfterburnerPanelProps> = ({ 
  telemetry,
  onApplySettings,
  onMasterBypassTriggered
}) => {
  const [state, setState] = useState<AfterburnerState>({
    coreVoltagePercent: 0,
    coreVoltageUnlocked: false,
    powerLimitPercent: 100, // 50 - 130%
    tempLimitC: 84, // 65 - 90°C
    tempPowerLinked: true,
    prioritizeTemp: false,
    coreClockOffsetMhz: 120, // +120 MHz OC
    memoryClockOffsetMhz: 650, // +650 MHz OC (GDDR6X)
    fanSpeedPercent: 65,
    fanAuto: true,
    fanCurveEnabled: true,
    startupApply: true,
    selectedProfile: 1,
    throttleFlags: {
      power: telemetry.gpu.powerWatts > 280,
      thermal: telemetry.gpu.temperatureC > 82,
      voltage: false,
      noLoad: telemetry.gpu.usage < 10,
    },
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [forceP0Active, setForceP0Active] = useState(false);
  const [msiModeActive, setMsiModeActive] = useState(true);
  const [commandLogs, setCommandLogs] = useState<string[]>([
    'NVML / NVIDIA-SMI Backend: Initialized & Bound to Device 0',
    'PCIe Interrupt Mode: Message Signaled Interrupts (MSI) Enforced',
  ]);

  // Synchronize power & temp limits when linked
  const handlePowerLimitChange = (val: number) => {
    setState(prev => {
      let nextTemp = prev.tempLimitC;
      if (prev.tempPowerLinked) {
        nextTemp = Math.min(90, Math.max(65, Math.round(84 + (val - 100) * 0.25)));
      }
      return { ...prev, powerLimitPercent: val, tempLimitC: nextTemp };
    });
  };

  const handleTempLimitChange = (val: number) => {
    setState(prev => {
      let nextPower = prev.powerLimitPercent;
      if (prev.tempPowerLinked) {
        nextPower = Math.min(130, Math.max(50, Math.round(100 + (val - 84) * 4)));
      }
      return { ...prev, tempLimitC: val, powerLimitPercent: nextPower };
    });
  };

  const applyGpuHardwareAdjustment = async (customOverrides?: Partial<AfterburnerState>) => {
    setIsApplying(true);
    const targetState = { ...state, ...(customOverrides || {}) };

    try {
      const response = await fetch('/api/hardware/apply-gpu-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          powerLimitPercent: targetState.powerLimitPercent,
          tempLimitC: targetState.tempLimitC,
          coreClockOffsetMhz: targetState.coreClockOffsetMhz,
          memoryClockOffsetMhz: targetState.memoryClockOffsetMhz,
          fanSpeedPercent: targetState.fanSpeedPercent,
          forcePState0: forceP0Active,
          enableMsiMode: msiModeActive,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 2000);
        if (data.commands && data.commands.length > 0) {
          setCommandLogs(prev => [...prev.slice(-8), ...data.commands]);
        }
        if (onApplySettings) {
          onApplySettings(targetState);
        }
      }
    } catch (err) {
      console.error('Failed to dispatch GPU tuning:', err);
    } finally {
      setIsApplying(false);
    }
  };

  // 1-Click Unlock Maximum GPU Power & Clocks
  const handleMaxPerformanceUnlock = async () => {
    setIsApplying(true);
    const maxGpuState: AfterburnerState = {
      ...state,
      powerLimitPercent: 130, // Max 130% TDP
      tempLimitC: 90,
      coreClockOffsetMhz: 175,
      memoryClockOffsetMhz: 1000,
      coreVoltageUnlocked: true,
      coreVoltagePercent: 100,
      fanAuto: true,
    };
    setForceP0Active(true);
    setMsiModeActive(true);
    setState(maxGpuState);

    await applyGpuHardwareAdjustment(maxGpuState);

    if (onMasterBypassTriggered) {
      onMasterBypassTriggered();
    }
  };

  const handleReset = () => {
    const defaultState: AfterburnerState = {
      ...state,
      coreVoltagePercent: 0,
      coreVoltageUnlocked: false,
      powerLimitPercent: 100,
      tempLimitC: 84,
      coreClockOffsetMhz: 0,
      memoryClockOffsetMhz: 0,
      fanAuto: true,
    };
    setForceP0Active(false);
    setState(defaultState);
    applyGpuHardwareAdjustment(defaultState);
  };

  const effectiveGpuClock = Math.round(2205 + (telemetry.gpu.usage * 3.4) + state.coreClockOffsetMhz);
  const effectiveMemClock = 1400 + Math.round(state.memoryClockOffsetMhz / 8);

  const isGpuPowerThrottling = telemetry.gpu.powerWatts >= (285 * (state.powerLimitPercent / 100));
  const isGpuThermalThrottling = telemetry.gpu.temperatureC >= state.tempLimitC;

  return (
    <div className="space-y-4 font-sans text-xs">
      
      {/* 1-CLICK UNRESTRICTED GPU POWER & CLOCKS BANNER */}
      <div className="bg-gradient-to-r from-emerald-950/90 via-blue-950/70 to-slate-900 border-2 border-emerald-500/60 rounded-xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3 shadow-[0_0_25px_rgba(16,185,129,0.25)]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600/30 border border-emerald-500/60 flex items-center justify-center text-emerald-400 shrink-0 animate-pulse">
            <Zap className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-black text-white uppercase tracking-wide">
                UNRESTRICTED GPU POWER & P-STATE 0 ENGINE
              </span>
              <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded text-[10px] font-mono font-bold">
                NVIDIA-SMI & NVML
              </span>
            </div>
            <p className="text-slate-300 text-[11px] mt-0.5">
              Unlock 130% Board Power Target (TDP), force highest P0 clock state, and enable Message Signaled Interrupts (MSI Mode) for zero frame drop.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
          <button
            onClick={handleMaxPerformanceUnlock}
            disabled={isApplying}
            className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-black rounded-lg uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all active:scale-95"
          >
            <Zap className="w-4 h-4 fill-white" />
            {isApplying ? 'APPLYING GPU OC...' : '⚡ UNLOCK MAXIMUM GPU POWER (130% TDP)'}
          </button>
        </div>
      </div>

      {/* Main Afterburner Interface Container */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-4">
        
        {/* Hardware Status Header & Live Dials */}
        <div className="flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 pb-3 gap-2">
          <div className="flex items-center gap-2">
            <Tv className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-2">
                <span>{telemetry.gpu.name}</span>
                <span className="px-1.5 py-0.5 bg-emerald-950 text-emerald-400 rounded text-[10px] font-mono font-bold border border-emerald-800">
                  PCIe Gen4 x16
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Driver 572.16 &bull; NVML API &bull; BIOS 95.03.2B.00.70
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Force P-State 0 Toggle */}
            <button
              onClick={() => {
                const next = !forceP0Active;
                setForceP0Active(next);
                applyGpuHardwareAdjustment();
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all border ${
                forceP0Active
                  ? 'bg-amber-600 text-white border-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.4)]'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
              }`}
            >
              {forceP0Active ? '⚡ FORCE P0 ACTIVE' : 'FORCE P0 (MAX CLOCKS)'}
            </button>

            {/* MSI Mode Toggle */}
            <button
              onClick={() => {
                const next = !msiModeActive;
                setMsiModeActive(next);
                applyGpuHardwareAdjustment();
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold transition-all border ${
                msiModeActive
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-950 text-slate-400 border-slate-800'
              }`}
            >
              {msiModeActive ? 'MSI MODE: HIGH' : 'LINE INTERRUPT'}
            </button>
          </div>
        </div>

        {/* Live Gauges Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400 font-mono uppercase">GPU Core Clock</div>
            <div className="text-xl font-mono font-bold text-emerald-400 mt-1">{effectiveGpuClock} MHz</div>
            <div className="text-[10px] text-emerald-500 font-mono">+{state.coreClockOffsetMhz} MHz Offset</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Memory Clock (VRAM)</div>
            <div className="text-xl font-mono font-bold text-blue-400 mt-1">{effectiveMemClock} MHz</div>
            <div className="text-[10px] text-blue-500 font-mono">+{state.memoryClockOffsetMhz} MHz (GDDR6X)</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Power Draw</div>
            <div className="text-xl font-mono font-bold text-amber-400 mt-1">{telemetry.gpu.powerWatts} W</div>
            <div className="text-[10px] text-slate-400 font-mono">Target: {state.powerLimitPercent}% TDP</div>
          </div>

          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-center">
            <div className="text-[10px] text-slate-400 font-mono uppercase">Edge / Hotspot Temp</div>
            <div className="text-xl font-mono font-bold text-rose-400 mt-1">
              {telemetry.gpu.temperatureC}°C / {telemetry.gpu.hotspotTempC}°C
            </div>
            <div className="text-[10px] text-slate-400 font-mono">Limit: {state.tempLimitC}°C</div>
          </div>
        </div>

        {/* Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Core Voltage (%) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200">Core Voltage</span>
                <button
                  onClick={() => setState(prev => ({ ...prev, coreVoltageUnlocked: !prev.coreVoltageUnlocked }))}
                  className="text-slate-400 hover:text-white"
                  title="Unlock Voltage Control"
                >
                  {state.coreVoltageUnlocked ? <Unlock className="w-3.5 h-3.5 text-rose-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>
              <span className="font-mono font-bold text-xs text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                +{state.coreVoltagePercent} %
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="5"
              disabled={!state.coreVoltageUnlocked}
              value={state.coreVoltagePercent}
              onChange={(e) => setState(prev => ({ ...prev, coreVoltagePercent: Number(e.target.value) }))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 disabled:opacity-40"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>Stock (+0%)</span>
              <span>Safe (+50%)</span>
              <span>Max Boost (+100%)</span>
            </div>
          </div>

          {/* Power Limit (%) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-200">Power Limit (TDP)</span>
                <button
                  onClick={() => setState(prev => ({ ...prev, tempPowerLinked: !prev.tempPowerLinked }))}
                  className="text-slate-400 hover:text-white"
                  title={state.tempPowerLinked ? 'Unlink Power & Temp' : 'Link Power & Temp'}
                >
                  {state.tempPowerLinked ? <Link className="w-3.5 h-3.5 text-blue-400" /> : <Unlink className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>
              <span className="font-mono font-bold text-xs text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                {state.powerLimitPercent} %
              </span>
            </div>
            <input
              type="range"
              min="50"
              max="130"
              step="1"
              value={state.powerLimitPercent}
              onChange={(e) => handlePowerLimitChange(Number(e.target.value))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>50% (Eco)</span>
              <span>100% (Stock)</span>
              <span>130% (Max OC)</span>
            </div>
          </div>

          {/* Temp Limit (°C) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">Temperature Limit</span>
              <span className="font-mono font-bold text-xs text-amber-400 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-800">
                {state.tempLimitC} °C
              </span>
            </div>
            <input
              type="range"
              min="65"
              max="90"
              step="1"
              value={state.tempLimitC}
              onChange={(e) => handleTempLimitChange(Number(e.target.value))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>65°C</span>
              <span>84°C (Default)</span>
              <span>90°C (Max)</span>
            </div>
          </div>

          {/* Core Clock Offset (+/- MHz) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">Core Clock (MHz Offset)</span>
              <span className="font-mono font-bold text-xs text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                {state.coreClockOffsetMhz > 0 ? `+${state.coreClockOffsetMhz}` : state.coreClockOffsetMhz} MHz
              </span>
            </div>
            <input
              type="range"
              min="-200"
              max="300"
              step="10"
              value={state.coreClockOffsetMhz}
              onChange={(e) => setState(prev => ({ ...prev, coreClockOffsetMhz: Number(e.target.value) }))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-200 MHz</span>
              <span>+0 (Stock)</span>
              <span>+300 MHz</span>
            </div>
          </div>

          {/* Memory Clock Offset (+/- MHz) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-200">Memory Clock (VRAM Offset)</span>
              <span className="font-mono font-bold text-xs text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800">
                {state.memoryClockOffsetMhz > 0 ? `+${state.memoryClockOffsetMhz}` : state.memoryClockOffsetMhz} MHz
              </span>
            </div>
            <input
              type="range"
              min="-500"
              max="1500"
              step="50"
              value={state.memoryClockOffsetMhz}
              onChange={(e) => setState(prev => ({ ...prev, memoryClockOffsetMhz: Number(e.target.value) }))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>-500 MHz</span>
              <span>+0 (Stock)</span>
              <span>+1500 MHz</span>
            </div>
          </div>

          {/* Fan Speed (%) */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-200">Fan Speed Tachometer</span>
                <button
                  onClick={() => setState(prev => ({ ...prev, fanAuto: !prev.fanAuto }))}
                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                    state.fanAuto ? 'bg-emerald-950 text-emerald-400 border-emerald-800' : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {state.fanAuto ? 'AUTO' : 'MANUAL'}
                </button>
              </div>
              <span className="font-mono font-bold text-xs text-indigo-400 bg-indigo-950/80 px-2 py-0.5 rounded border border-indigo-800">
                {state.fanSpeedPercent} %
              </span>
            </div>
            <input
              type="range"
              min="30"
              max="100"
              step="5"
              disabled={state.fanAuto}
              value={state.fanSpeedPercent}
              onChange={(e) => setState(prev => ({ ...prev, fanSpeedPercent: Number(e.target.value) }))}
              onMouseUp={() => applyGpuHardwareAdjustment()}
              onTouchEnd={() => applyGpuHardwareAdjustment()}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 disabled:opacity-40"
            />
            <div className="flex justify-between text-[10px] text-slate-400 font-mono">
              <span>30% (Silent)</span>
              <span>65% (Balanced)</span>
              <span>100% (Turbo Cooling)</span>
            </div>
          </div>

        </div>

        {/* Live NVML Execution Output Stream */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
            <span className="text-[11px] font-bold text-slate-300 font-mono flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" /> NVML / NVIDIA-SMI Command Feedback
            </span>
            <span className="text-[10px] text-emerald-400 font-mono">STATUS: SYNCED</span>
          </div>
          <div className="space-y-1 font-mono text-[10px] text-slate-400 max-h-20 overflow-y-auto">
            {commandLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-1">
                <span className="text-emerald-500">&gt;</span>
                <span className="text-slate-300">{log}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Controls & Profiles */}
        <div className="flex flex-col sm:flex-row items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-xl gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Profiles:</span>
            {[1, 2, 3, 4, 5].map((slot) => (
              <button
                key={slot}
                onClick={() => setState(prev => ({ ...prev, selectedProfile: slot }))}
                className={`w-7 h-7 rounded text-xs font-mono font-bold transition-all border ${
                  state.selectedProfile === slot
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                }`}
              >
                {slot}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleReset}
              className="flex-1 sm:flex-none px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-mono font-bold transition-colors flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Clocks
            </button>
            <button
              onClick={() => applyGpuHardwareAdjustment()}
              disabled={isApplying}
              className="flex-1 sm:flex-none px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.4)] flex items-center justify-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              {savedSuccess ? 'GPU Clocks Applied!' : isApplying ? 'Applying...' : 'Apply GPU Settings'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
