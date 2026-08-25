import React, { useState } from 'react';
import { Cpu, Zap, Activity, Award, CheckCircle2, Shield, Info, Gauge, Layers, RefreshCw } from 'lucide-react';
import { CpuZInfo, TelemetrySnapshot } from '../types';

interface CpuZViewProps {
  telemetry: TelemetrySnapshot;
}

export const CpuZView: React.FC<CpuZViewProps> = ({ telemetry }) => {
  const [benchRunning, setBenchRunning] = useState(false);
  const [benchCompleted, setBenchCompleted] = useState(false);
  const [benchScores, setBenchScores] = useState({ single: 914, multi: 16820 });
  const [selectedReference, setSelectedReference] = useState('14900k');

  const cpuInfo: CpuZInfo = {
    name: 'Intel Core i9-14900KS',
    codeName: 'Raptor Lake Refresh',
    package: 'Socket LGA1700',
    technology: 'Intel 7 (10nm SuperFin)',
    coreVoltage: +(1.24 + (telemetry.cpu.overallUsage * 0.0015)).toFixed(3),
    specification: '14th Gen Intel(R) Core(TM) i9-14900KS @ 3.20GHz',
    family: '6',
    extFamily: '6',
    model: '7',
    stepping: '1',
    instructions: ['MMX', 'SSE', 'SSE2', 'SSE3', 'SSSE3', 'SSE4.1', 'SSE4.2', 'EM64T', 'VT-x', 'AES', 'AVX', 'AVX2', 'FMA3', 'SHA', 'SpeedShift', 'TSX'],
    coreSpeedMhz: Math.round(telemetry.cpu.clockGhz * 1000),
    multiplier: `x ${(telemetry.cpu.clockGhz * 10).toFixed(1)} (8.0 - 62.0)`,
    busSpeedMhz: 100.0,
    l1Data: '8 x 48 KB (P) + 16 x 32 KB (E)',
    l1Inst: '8 x 32 KB (P) + 16 x 64 KB (E)',
    level2: '8 x 2 MB (P) + 4 x 4 MB (E)',
    level3: '36 MB (Unified Shared SmartCache)',
    pCores: 8,
    eCores: 16,
    threads: 32,
  };

  const handleRunBench = () => {
    setBenchRunning(true);
    setBenchCompleted(false);
    setTimeout(() => {
      // simulate realistic fluctuation based on clock speed and thermals
      const thermalFactor = telemetry.cpu.temperatureC > 85 ? 0.94 : 1.0;
      setBenchScores({
        single: Math.round(920 * (telemetry.cpu.clockGhz / 5.5) * thermalFactor),
        multi: Math.round(16950 * (telemetry.cpu.clockGhz / 5.0) * thermalFactor),
      });
      setBenchRunning(false);
      setBenchCompleted(true);
    }, 1400);
  };

  const referenceTargets: Record<string, { name: string; single: number; multi: number }> = {
    '14900k': { name: 'Intel Core i9-14900K (Reference)', single: 910, multi: 16750 },
    '7800x3d': { name: 'AMD Ryzen 7 7800X3D', single: 710, multi: 7850 },
    '9950x': { name: 'AMD Ryzen 9 9950X', single: 885, multi: 17200 },
    '13900k': { name: 'Intel Core i9-13900K', single: 890, multi: 16200 },
  };

  const currentRef = referenceTargets[selectedReference];

  return (
    <div className="space-y-6">
      {/* Top Banner / CPU-Z Style Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-blue-600/20 border border-blue-500/40 flex items-center justify-center text-blue-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">{cpuInfo.name}</h2>
              <span className="px-2 py-0.5 bg-blue-950/80 border border-blue-800 text-blue-400 text-[11px] font-mono rounded">
                {cpuInfo.package}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">{cpuInfo.specification}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">Active VCore</div>
            <div className="text-sm font-mono font-bold text-emerald-400">{cpuInfo.coreVoltage} V</div>
          </div>
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">Package Temp</div>
            <div className={`text-sm font-mono font-bold ${telemetry.cpu.temperatureC > 85 ? 'text-rose-400' : 'text-blue-400'}`}>
              {telemetry.cpu.temperatureC}°C
            </div>
          </div>
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">Topology</div>
            <div className="text-sm font-mono font-bold text-indigo-400">
              {cpuInfo.pCores}P + {cpuInfo.eCores}E ({cpuInfo.threads}T)
            </div>
          </div>
        </div>
      </div>

      {/* Main CPU-Z Specification Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Processor Info & Clocks */}
        <div className="space-y-6">
          {/* Processor Architectural Specs */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-400" /> Processor Identity
              </span>
              <span className="text-[11px] font-mono text-slate-500">{cpuInfo.technology}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">Code Name:</span>
                <span className="text-slate-200 ml-2 font-medium">{cpuInfo.codeName}</span>
              </div>
              <div>
                <span className="text-slate-500">Package:</span>
                <span className="text-slate-200 ml-2 font-medium">{cpuInfo.package}</span>
              </div>
              <div>
                <span className="text-slate-500">Family:</span>
                <span className="text-slate-200 ml-2">{cpuInfo.family} (Ext: {cpuInfo.extFamily})</span>
              </div>
              <div>
                <span className="text-slate-500">Model:</span>
                <span className="text-slate-200 ml-2">{cpuInfo.model} (Stepping: {cpuInfo.stepping})</span>
              </div>
              <div>
                <span className="text-slate-500">Core Voltage (VID):</span>
                <span className="text-emerald-400 ml-2 font-bold">{cpuInfo.coreVoltage} V</span>
              </div>
              <div>
                <span className="text-slate-500">TDP / Base Power:</span>
                <span className="text-slate-200 ml-2 font-medium">150 W (PL2: 253 W)</span>
              </div>
            </div>

            {/* Instruction Sets */}
            <div className="pt-2 border-t border-slate-800/80">
              <div className="text-[11px] text-slate-400 font-mono mb-1.5 font-bold">Instruction Extensions:</div>
              <div className="flex flex-wrap gap-1">
                {cpuInfo.instructions.map((inst) => (
                  <span key={inst} className="px-1.5 py-0.5 bg-slate-950 border border-slate-800 text-[10px] font-mono text-slate-300 rounded">
                    {inst}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Clocks & Multipliers */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" /> Clocks & Multiplier (Core #0)
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">
                {cpuInfo.coreSpeedMhz} MHz
              </span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">Core Speed:</span>
                <span className="text-slate-200 ml-2 font-bold">{cpuInfo.coreSpeedMhz} MHz</span>
              </div>
              <div>
                <span className="text-slate-500">Multiplier:</span>
                <span className="text-slate-200 ml-2">{cpuInfo.multiplier}</span>
              </div>
              <div>
                <span className="text-slate-500">Bus Speed (BCLK):</span>
                <span className="text-slate-200 ml-2">{cpuInfo.busSpeedMhz.toFixed(2)} MHz</span>
              </div>
              <div>
                <span className="text-slate-500">Rated FSB / DMI:</span>
                <span className="text-slate-200 ml-2">DMI 4.0 x8 (16 GT/s)</span>
              </div>
            </div>

            {/* Live Core Clock Bars */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Active Frequency Target</span>
                <span className="text-blue-400 font-bold">{telemetry.cpu.clockGhz.toFixed(2)} GHz</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div 
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, (telemetry.cpu.clockGhz / 6.0) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Cache Hierarchy & Benchmark Simulator */}
        <div className="space-y-6">
          {/* Caches */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" /> Cache Hierarchy
              </span>
              <span className="text-[11px] font-mono text-slate-500">SmartCache Total: 68 MB</span>
            </div>

            <div className="space-y-2 text-xs font-mono">
              <div className="flex items-center justify-between p-2 bg-slate-950/60 rounded border border-slate-800/60">
                <span className="text-slate-400 font-medium">L1 Data Cache:</span>
                <span className="text-slate-200 font-bold">{cpuInfo.l1Data}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-950/60 rounded border border-slate-800/60">
                <span className="text-slate-400 font-medium">L1 Instruction Cache:</span>
                <span className="text-slate-200 font-bold">{cpuInfo.l1Inst}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-950/60 rounded border border-slate-800/60">
                <span className="text-slate-400 font-medium">Level 2 Cache:</span>
                <span className="text-slate-200 font-bold">{cpuInfo.level2}</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-slate-950/60 rounded border border-slate-800/60">
                <span className="text-slate-400 font-medium">Level 3 Cache:</span>
                <span className="text-indigo-400 font-bold">{cpuInfo.level3}</span>
              </div>
            </div>
          </div>

          {/* CPU-Z Style Synthetic Benchmark Suite */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" /> CPU-Z Bench & Stress
              </span>
              <div className="flex items-center gap-2">
                <select
                  value={selectedReference}
                  onChange={(e) => setSelectedReference(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded text-[11px] font-mono text-slate-300 px-2 py-1 focus:outline-none focus:border-blue-500"
                >
                  <option value="14900k">Ref: i9-14900K</option>
                  <option value="7800x3d">Ref: Ryzen 7 7800X3D</option>
                  <option value="9950x">Ref: Ryzen 9 9950X</option>
                  <option value="13900k">Ref: i9-13900K</option>
                </select>
                <button
                  onClick={handleRunBench}
                  disabled={benchRunning}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white rounded text-xs font-bold flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className={`w-3 h-3 ${benchRunning ? 'animate-spin' : ''}`} />
                  {benchRunning ? 'Benchmarking...' : 'Bench CPU'}
                </button>
              </div>
            </div>

            {/* Benchmark Scores Comparison */}
            <div className="space-y-3 pt-1">
              {/* Single Thread Score */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">CPU Single Thread</span>
                  <div className="flex items-center gap-3">
                    <span className="text-white font-bold">{benchScores.single}</span>
                    <span className="text-slate-500 text-[10px]">vs {currentRef.single} ({currentRef.name})</span>
                  </div>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800 relative">
                  <div 
                    className="h-full bg-blue-500 transition-all duration-500"
                    style={{ width: `${Math.min(100, (benchScores.single / 1000) * 100)}%` }}
                  ></div>
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                    style={{ left: `${(currentRef.single / 1000) * 100}%` }}
                    title={`Reference: ${currentRef.single}`}
                  ></div>
                </div>
              </div>

              {/* Multi Thread Score */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">CPU Multi Thread ({cpuInfo.threads}T)</span>
                  <div className="flex items-center gap-3">
                    <span className="text-emerald-400 font-bold">{benchScores.multi}</span>
                    <span className="text-slate-500 text-[10px]">vs {currentRef.multi}</span>
                  </div>
                </div>
                <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800 relative">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${Math.min(100, (benchScores.multi / 20000) * 100)}%` }}
                  ></div>
                  <div 
                    className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-10"
                    style={{ left: `${(currentRef.multi / 20000) * 100}%` }}
                    title={`Reference: ${currentRef.multi}`}
                  ></div>
                </div>
              </div>

              {benchCompleted && (
                <div className="p-2 bg-emerald-950/40 border border-emerald-800/60 rounded text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  Benchmark completed. Score: +{((benchScores.multi / currentRef.multi - 1) * 100).toFixed(1)}% vs Reference.
                </div>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
