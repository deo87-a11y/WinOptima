import React, { useState } from 'react';
import { 
  Laptop, 
  ShieldAlert, 
  ShieldCheck, 
  Zap, 
  Sliders, 
  Layers, 
  Cpu, 
  Tv, 
  Check, 
  RotateCcw, 
  Lock, 
  Unlock, 
  AlertTriangle,
  Terminal,
  Activity,
  Gauge,
  Sparkles,
  Download
} from 'lucide-react';
import { LaptopFirmwareModel, MemoryXmpState, TelemetrySnapshot } from '../types';
import { LAPTOP_FIRMWARE_PRESETS } from '../data/laptopFirmwarePresets';

interface LaptopFirmwareEmulatorProps {
  telemetry: TelemetrySnapshot;
  selectedLaptop: LaptopFirmwareModel;
  onSelectLaptop: (laptop: LaptopFirmwareModel) => void;
  memoryState: MemoryXmpState;
  onUpdateMemoryState: (updater: (prev: MemoryXmpState) => MemoryXmpState) => void;
  onMasterBypass?: () => void;
}

export const LaptopFirmwareEmulator: React.FC<LaptopFirmwareEmulatorProps> = ({
  telemetry,
  selectedLaptop,
  onSelectLaptop,
  memoryState,
  onUpdateMemoryState,
  onMasterBypass,
}) => {
  const [bypasses, setBypasses] = useState(selectedLaptop.bypasses);
  const [activeSection, setActiveSection] = useState<'firmware' | 'memory_xmp' | 'voltage_bypass'>('memory_xmp');
  const [customVdd, setCustomVdd] = useState(memoryState.vddVoltage);
  const [customGpuVddc, setCustomGpuVddc] = useState(1.050);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [isInjecting, setIsInjecting] = useState(false);

  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleToggleBypass = (key: keyof LaptopFirmwareModel['bypasses']) => {
    setBypasses(prev => {
      const next = { ...prev, [key]: !prev[key] };
      const willBeActive = next[key];
      if (key === 'ramVoltageBypassed') {
        onUpdateMemoryState(m => ({
          ...m,
          voltageRestrictionBypassed: willBeActive,
          pmicLocked: !willBeActive,
          spdWriteProtected: !willBeActive,
        }));
      }
      if (key === 'xmpCustomUnlocked') {
        onUpdateMemoryState(m => ({
          ...m,
          xmpRestrictionBypassed: willBeActive,
        }));
      }
      triggerNotice(`${willBeActive ? '🔓 BYPASSED' : '🔒 RESTORED'}: Laptop ${key.replace(/([A-Z])/g, ' $1')}`);
      return next;
    });
  };

  const handleSelectLaptopPreset = (id: string) => {
    const found = LAPTOP_FIRMWARE_PRESETS.find(p => p.id === id);
    if (found) {
      onSelectLaptop(found);
      setBypasses(found.bypasses);
      triggerNotice(`💻 Emulating Laptop Hardware & OEM Firmware: ${found.name} (${found.brand})`);
    }
  };

  const handleApplyXmpProfile = (profile: MemoryXmpState['activeProfile']) => {
    let freq = 5600;
    let cl = 40;
    let trcd = 40;
    let trp = 40;
    let tras = 80;
    let vdd = 1.10;

    if (profile === 'XMP_PROFILE_1') {
      freq = selectedLaptop.maxOverclockMhz || 6400;
      cl = 32;
      trcd = 38;
      trp = 38;
      tras = 76;
      vdd = 1.35;
    } else if (profile === 'XMP_PROFILE_2') {
      freq = (selectedLaptop.maxOverclockMhz || 6400) + 400;
      cl = 34;
      trcd = 40;
      trp = 40;
      tras = 84;
      vdd = 1.40;
    } else if (profile === 'EXPO_AGGRESSIVE') {
      freq = 6000;
      cl = 30;
      trcd = 36;
      trp = 36;
      tras = 72;
      vdd = 1.42;
    } else if (profile === 'MANUAL_UNRESTRICTED') {
      freq = 6800;
      cl = 30;
      trcd = 36;
      trp = 36;
      tras = 68;
      vdd = 1.45;
    }

    setCustomVdd(vdd);
    onUpdateMemoryState(prev => ({
      ...prev,
      activeProfile: profile,
      dramFrequencyMhz: freq,
      casLatencyCl: cl,
      trcd,
      trp,
      tras,
      vddVoltage: vdd,
      vddqVoltage: vdd,
    }));

    triggerNotice(`⚡ Applied Memory Profile: ${profile.replace(/_/g, ' ')} (${freq} MT/s @ ${vdd}V VDD)`);
  };

  const handleApplyCustomVoltages = async () => {
    setIsInjecting(true);
    try {
      // Dispatch hardware bypass call to backend
      await fetch('/api/hardware/apply-gpu-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customGpuVoltageMv: Math.round(customGpuVddc * 1000),
          customRamVoltageV: customVdd,
          bypassRamPmicLock: bypasses.ramVoltageBypassed,
          bypassGpuDynamicBoost: bypasses.gpuVoltageBypassed,
        }),
      });

      onUpdateMemoryState(prev => ({
        ...prev,
        vddVoltage: customVdd,
        vddqVoltage: customVdd,
      }));

      triggerNotice(`🔥 Hardware Voltage Restrictions Bypassed: RAM VDD=${customVdd.toFixed(2)}V, GPU VDDC=${customGpuVddc.toFixed(3)}V`);
    } catch (e) {
      console.error(e);
    } finally {
      setIsInjecting(false);
    }
  };

  return (
    <div className="space-y-4 font-sans text-xs">
      
      {/* Top Notice */}
      {actionNotice && (
        <div className="p-3 bg-slate-950 border border-blue-500 rounded-lg text-slate-100 font-mono text-xs flex items-center justify-between shadow-xl animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-slate-400 hover:text-white font-bold">✕</button>
        </div>
      )}

      {/* Laptop & Firmware Emulation Header */}
      <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950/80 border border-slate-800 rounded-xl p-4 shadow-xl">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/50 flex items-center justify-center text-blue-400 shrink-0 shadow-[0_0_15px_rgba(59,130,246,0.3)]">
              <Laptop className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-white tracking-tight">
                  Laptop Hardware & Firmware Emulator
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-950 text-blue-400 border border-blue-800">
                  {selectedLaptop.brand}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                  UEFI + EC BYPASS ACTIVE
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono mt-0.5">
                Emulating {selectedLaptop.name} ({selectedLaptop.chassis}) &bull; {selectedLaptop.biosVendor}
              </p>
            </div>
          </div>

          {/* Model Switcher Dropdown */}
          <div className="flex items-center gap-2 w-full lg:w-auto">
            <label className="text-[11px] text-slate-400 font-mono uppercase font-bold shrink-0">Model Emulated:</label>
            <select
              value={selectedLaptop.id}
              onChange={(e) => handleSelectLaptopPreset(e.target.value)}
              className="bg-slate-900 border border-slate-700 text-slate-100 rounded-lg px-3 py-1.5 font-mono text-xs focus:outline-none focus:border-blue-500 w-full lg:w-64"
            >
              {LAPTOP_FIRMWARE_PRESETS.map(preset => (
                <option key={preset.id} value={preset.id}>
                  {preset.name} ({preset.brand})
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Emulated Laptop Specs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4 pt-3 border-t border-slate-800/80">
          <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800/80">
            <div className="text-[9px] text-slate-500 font-mono uppercase">Laptop Mobile CPU</div>
            <div className="text-xs font-mono font-bold text-white truncate mt-0.5">{selectedLaptop.cpuModel}</div>
            <div className="text-[10px] text-blue-400 font-mono">PL1/PL2 Cap: {selectedLaptop.lockedRestrictions.pl1Pl2FirmwareCap}W</div>
          </div>

          <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800/80">
            <div className="text-[9px] text-slate-500 font-mono uppercase">Mobile Discrete GPU</div>
            <div className="text-xs font-mono font-bold text-emerald-400 truncate mt-0.5">{selectedLaptop.gpuModel}</div>
            <div className="text-[10px] text-slate-400 font-mono">vBIOS VDDC: {selectedLaptop.stockGpuVoltageMv} mV</div>
          </div>

          <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800/80">
            <div className="text-[9px] text-slate-500 font-mono uppercase">Memory & PMIC Subsystem</div>
            <div className="text-xs font-mono font-bold text-indigo-400 truncate mt-0.5">{selectedLaptop.ramType}</div>
            <div className="text-[10px] text-slate-400 font-mono">Stock VDD: {selectedLaptop.stockVddVoltage}V &bull; Max: {selectedLaptop.maxOverclockMhz} MT/s</div>
          </div>

          <div className="p-2.5 bg-slate-950/80 rounded-lg border border-slate-800/80">
            <div className="text-[9px] text-slate-500 font-mono uppercase">BIOS / EC Firmware</div>
            <div className="text-xs font-mono font-bold text-amber-400 truncate mt-0.5">{selectedLaptop.biosVersion}</div>
            <div className="text-[10px] text-slate-400 font-mono truncate">{selectedLaptop.ecFirmware}</div>
          </div>
        </div>
      </div>

      {/* Mode Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSection('memory_xmp')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSection === 'memory_xmp'
              ? 'bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>RAM XMP / EXPO & Timing Engine</span>
        </button>

        <button
          onClick={() => setActiveSection('voltage_bypass')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSection === 'voltage_bypass'
              ? 'bg-rose-600 text-white shadow-[0_0_12px_rgba(225,29,72,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>Hardware Voltage Restriction Bypass (RAM + GPU)</span>
        </button>

        <button
          onClick={() => setActiveSection('firmware')}
          className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer ${
            activeSection === 'firmware'
              ? 'bg-indigo-600 text-white shadow-[0_0_12px_rgba(99,102,241,0.4)]'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>OEM Firmware Restrictions Matrix</span>
        </button>
      </div>

      {/* SECTION 1: RAM XMP / EXPO PROFILES & TIMINGS */}
      {activeSection === 'memory_xmp' && (
        <div className="space-y-4">
          
          {/* XMP Profiles Selector Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
              <div>
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-indigo-400" /> Memory Profile & Timing Preset (Laptop SODIMM)
                </span>
                <span className="text-[11px] text-slate-400 font-mono">
                  {memoryState.channels} &bull; {memoryState.memoryType} &bull; Total {memoryState.installedCapacityGb} GB
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase border ${
                  memoryState.xmpRestrictionBypassed 
                    ? 'bg-emerald-950 text-emerald-400 border-emerald-800' 
                    : 'bg-amber-950 text-amber-400 border-amber-800'
                }`}>
                  {memoryState.xmpRestrictionBypassed ? '⚡ XMP RESTRICTIONS BYPASSED' : '🔒 OEM JEDEC LOCKED'}
                </span>
              </div>
            </div>

            {/* Profile Buttons Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 pt-1 font-mono">
              {[
                { id: 'JEDEC_DEFAULT', name: 'JEDEC Stock', speed: '5600 MT/s', timings: 'CL46-45-45', vdd: '1.10V', color: 'slate' },
                { id: 'XMP_PROFILE_1', name: 'XMP Profile 1', speed: '6000 MT/s', timings: 'CL32-38-38', vdd: '1.35V', color: 'blue' },
                { id: 'XMP_PROFILE_2', name: 'XMP Profile 2', speed: '6400 MT/s', timings: 'CL34-40-40', vdd: '1.40V', color: 'indigo' },
                { id: 'EXPO_AGGRESSIVE', name: 'EXPO Aggressive', speed: '6000 MT/s', timings: 'CL30-36-36', vdd: '1.42V', color: 'emerald' },
                { id: 'MANUAL_UNRESTRICTED', name: 'Unrestricted Manual', speed: '6800 MT/s', timings: 'CL30-36-36', vdd: '1.45V', color: 'rose' },
              ].map((p) => {
                const isCurrent = memoryState.activeProfile === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => handleApplyXmpProfile(p.id as any)}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer relative overflow-hidden group ${
                      isCurrent
                        ? 'bg-slate-800 border-blue-500 shadow-[0_0_15px_rgba(59,130,246,0.2)] text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                    }`}
                  >
                    {isCurrent && (
                      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
                    )}
                    <div className="text-xs font-bold text-slate-100 flex items-center justify-between">
                      <span>{p.name}</span>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                    </div>
                    <div className="text-sm font-mono font-bold text-emerald-400 mt-1">{p.speed}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{p.timings}</div>
                    <div className="text-[10px] text-blue-400 font-bold mt-0.5">{p.vdd} VDD</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Primary & Secondary Memory Timings Table */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Primary Timings */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Primary RAM Subsystem Timings
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {memoryState.dramFrequencyMhz} MHz ({memoryState.gearRatio})
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">CAS Latency (tCL):</span>
                  <span className="font-bold text-white">{memoryState.casLatencyCl} T</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">RAS to CAS (tRCD):</span>
                  <span className="font-bold text-white">{memoryState.trcd} T</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Row Precharge (tRP):</span>
                  <span className="font-bold text-white">{memoryState.trp} T</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Active Time (tRAS):</span>
                  <span className="font-bold text-white">{memoryState.tras} T</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Command Rate:</span>
                  <span className="font-bold text-indigo-400">{memoryState.commandRate}</span>
                </div>
                <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">Memory Bandwidth:</span>
                  <span className="font-bold text-emerald-400">
                    {Math.round((memoryState.dramFrequencyMhz * 64 * 2) / 8 / 1000 * 0.94)} GB/s
                  </span>
                </div>
              </div>
            </div>

            {/* Voltage Status & PMIC Protection */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  DDR5 On-Die PMIC Power Rails
                </span>
                <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  memoryState.voltageRestrictionBypassed 
                    ? 'bg-rose-950 text-rose-300 border-rose-800' 
                    : 'bg-slate-950 text-slate-400 border-slate-800'
                }`}>
                  {memoryState.voltageRestrictionBypassed ? 'HIGH VOLTAGE UNLOCKED' : '1.10V SECURE LOCK'}
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">VDD (Array Voltage):</span>
                  <span className="text-rose-400 font-bold">{memoryState.vddVoltage.toFixed(2)} V</span>
                </div>
                <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">VDDQ (I/O Buffer):</span>
                  <span className="text-blue-400 font-bold">{memoryState.vddqVoltage.toFixed(2)} V</span>
                </div>
                <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">VPP (Wordline Boost):</span>
                  <span className="text-amber-400 font-bold">1.80 V</span>
                </div>
                <div className="p-2 bg-slate-950 rounded border border-slate-800 flex justify-between items-center">
                  <span className="text-slate-400">PMIC Write Protection:</span>
                  <span className={memoryState.pmicLocked ? 'text-amber-400' : 'text-emerald-400 font-bold'}>
                    {memoryState.pmicLocked ? 'LOCKED (Protected)' : 'BYPASSED (Custom Voltages Permitted)'}
                  </span>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* SECTION 2: HARDWARE VOLTAGE RESTRICTION BYPASS (RAM + GPU) */}
      {activeSection === 'voltage_bypass' && (
        <div className="space-y-4">
          
          <div className="bg-gradient-to-r from-rose-950/90 via-slate-900 to-amber-950/70 border-2 border-rose-500/70 rounded-xl p-4 shadow-[0_0_25px_rgba(225,29,72,0.2)]">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-rose-600/30 border border-rose-500/60 flex items-center justify-center text-rose-400 shrink-0">
                  <Zap className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">
                    Unrestricted Hardware Voltage & PMIC Override Switch
                  </h3>
                  <p className="text-slate-300 text-xs mt-0.5">
                    Bypasses laptop OEM vBIOS voltage locks, I2C power limits, and DDR5 SODIMM PMIC write restrictions.
                  </p>
                </div>
              </div>

              <button
                onClick={handleApplyCustomVoltages}
                disabled={isInjecting}
                className="px-4 py-2 bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-black rounded-lg uppercase tracking-wider flex items-center gap-2 shadow-[0_0_15px_rgba(225,29,72,0.5)] transition-all active:scale-95 cursor-pointer"
              >
                <Zap className="w-4 h-4 fill-white" />
                {isInjecting ? 'INJECTING VOLTAGE OVERRIDES...' : '⚡ INJECT CUSTOM VOLTAGES'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* RAM Voltage Control Slider & Override */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-xs uppercase font-mono">DDR5 RAM VDD Voltage Control</span>
                  <button
                    onClick={() => handleToggleBypass('ramVoltageBypassed')}
                    className="text-slate-400 hover:text-white"
                    title="Toggle RAM PMIC Voltage Restriction"
                  >
                    {bypasses.ramVoltageBypassed ? <Unlock className="w-3.5 h-3.5 text-rose-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
                <span className="text-xs font-mono font-bold text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800">
                  {customVdd.toFixed(2)} V
                </span>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min="1.10"
                  max="1.50"
                  step="0.01"
                  value={customVdd}
                  disabled={!bypasses.ramVoltageBypassed}
                  onChange={(e) => setCustomVdd(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500 disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>1.10V (JEDEC Stock)</span>
                  <span>1.35V (XMP 1)</span>
                  <span>1.45V (Extreme OC)</span>
                  <span>1.50V (Max)</span>
                </div>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Stock Laptop JEDEC VDD:</span>
                  <span className="text-slate-200">{selectedLaptop.stockVddVoltage} V</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">PMIC High-Voltage Mode:</span>
                  <span className={bypasses.ramVoltageBypassed ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {bypasses.ramVoltageBypassed ? 'ENABLED (Bit 0x14 Cleared)' : 'DISABLED'}
                  </span>
                </div>
              </div>
            </div>

            {/* GPU Core Voltage (VDDC) Override */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-xs uppercase font-mono">GPU VDDC Core Voltage Limit</span>
                  <button
                    onClick={() => handleToggleBypass('gpuVoltageBypassed')}
                    className="text-slate-400 hover:text-white"
                    title="Toggle GPU Voltage Lock"
                  >
                    {bypasses.gpuVoltageBypassed ? <Unlock className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-slate-400" />}
                  </button>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800">
                  {customGpuVddc.toFixed(3)} V ({Math.round(customGpuVddc * 1000)} mV)
                </span>
              </div>

              <div className="space-y-2">
                <input
                  type="range"
                  min="0.950"
                  max="1.150"
                  step="0.005"
                  value={customGpuVddc}
                  disabled={!bypasses.gpuVoltageBypassed}
                  onChange={(e) => setCustomGpuVddc(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500 disabled:opacity-40"
                />
                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>0.950V (Eco)</span>
                  <span>1.000V (Stock vBIOS)</span>
                  <span>1.075V (Boost)</span>
                  <span>1.150V (Unrestricted)</span>
                </div>
              </div>

              <div className="p-2.5 bg-slate-950 rounded-lg border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-400">Stock Mobile vBIOS VDDC:</span>
                  <span className="text-slate-200">{selectedLaptop.stockGpuVoltageMv} mV</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Dynamic Boost Lock Override:</span>
                  <span className={bypasses.gpuVoltageBypassed ? 'text-emerald-400 font-bold' : 'text-slate-500'}>
                    {bypasses.gpuVoltageBypassed ? 'BYPASSED (175W Forced P0)' : 'ENGAGED'}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}

      {/* SECTION 3: OEM FIRMWARE RESTRICTIONS MATRIX */}
      {activeSection === 'firmware' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                OEM Laptop Hardware & BIOS Lock Matrix ({selectedLaptop.name})
              </span>
              <p className="text-[11px] text-slate-400 font-mono">
                Flip individual hardware switches to toggle kernel and embedded controller bypasses
              </p>
            </div>
            <button
              onClick={() => {
                setBypasses({
                  undervoltLockBypassed: true,
                  gpuVoltageBypassed: true,
                  ramVoltageBypassed: true,
                  xmpCustomUnlocked: true,
                  ecPowerCapBypassed: true,
                  prochotOffsetBypassed: true,
                });
                onUpdateMemoryState(m => ({ ...m, voltageRestrictionBypassed: true, xmpRestrictionBypassed: true }));
                triggerNotice('⚡ All OEM Laptop Hardware & Firmware restrictions bypassed!');
              }}
              className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-mono font-bold transition-all"
            >
              Unlock All OEM Locks
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {[
              {
                key: 'undervoltLockBypassed' as const,
                title: 'Intel Undervolt Lock (MSR 0x150)',
                desc: 'Bypasses Intel Overclocking Lock bit 20 in UEFI firmware to allow CPU FIVR undervolting.',
                impact: '-15°C Thermals, Zero Throttling',
              },
              {
                key: 'ramVoltageBypassed' as const,
                title: 'RAM DDR5 PMIC Voltage Restriction',
                desc: 'Unlocks DDR5 On-Die Power Management IC from OEM 1.10V hard lock up to 1.50V.',
                impact: 'High-Frequency 6800 MT/s Overclocking',
              },
              {
                key: 'xmpCustomUnlocked' as const,
                title: 'OEM XMP/EXPO BIOS Menu Suppression',
                desc: 'Restores hidden memory XMP profile selection and custom sub-timings table.',
                impact: 'Up to +28% Memory Bandwidth',
              },
              {
                key: 'gpuVoltageBypassed' as const,
                title: 'vBIOS Dynamic Boost Voltage Lock',
                desc: 'Overrides mobile NVIDIA GPU voltage curve clamp at 985mV and forces unrestricted VDDC.',
                impact: '+175 MHz Sustained GPU Boost',
              },
              {
                key: 'ecPowerCapBypassed' as const,
                title: 'Embedded Controller (EC) Power Shunt',
                desc: `Overrides OEM ${selectedLaptop.lockedRestrictions.pl1Pl2FirmwareCap}W PL1/PL2 power ceiling back to desktop-grade 250W.`,
                impact: 'Maximum Sustained Multithread Clocks',
              },
              {
                key: 'prochotOffsetBypassed' as const,
                title: 'OEM Early Thermal PROCHOT Offset',
                desc: `Eliminates aggressive OEM thermal throttling (Offset ${selectedLaptop.lockedRestrictions.thermalProchotOffset}°C).`,
                impact: 'Full 100°C Thermal Headroom',
              },
            ].map(item => {
              const isBypassed = bypasses[item.key];
              return (
                <div
                  key={item.key}
                  onClick={() => handleToggleBypass(item.key)}
                  className={`p-3 rounded-lg border transition-all cursor-pointer flex flex-col justify-between select-none ${
                    isBypassed
                      ? 'bg-slate-950 border-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30'
                      : 'bg-slate-950/40 border-slate-800 text-slate-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-2">
                        <span>{item.title}</span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-1 font-sans leading-relaxed">
                        {item.desc}
                      </p>
                    </div>

                    <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold shrink-0 ${
                      isBypassed
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                        : 'bg-amber-950 text-amber-300 border border-amber-800'
                    }`}>
                      {isBypassed ? '⚡ BYPASSED' : '🔒 OEM LOCKED'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono mt-2 pt-2 border-t border-slate-800/80">
                    <span className={isBypassed ? 'text-emerald-400 font-semibold' : 'text-slate-500'}>
                      Impact: {item.impact}
                    </span>
                    <span className="text-blue-400 font-bold uppercase">
                      {isBypassed ? 'Click to Re-lock' : 'Click to Bypass'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
