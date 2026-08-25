import React from 'react';
import { Cpu, Zap, Sparkles } from 'lucide-react';

interface CoreMatrixProps {
  cores: number[];
  clockGhz: number;
  isThrottling: boolean;
  onOptimizeAffinities?: () => void;
}

export const CoreUtilizationMatrix: React.FC<CoreMatrixProps> = ({
  cores,
  clockGhz,
  isThrottling,
  onOptimizeAffinities,
}) => {
  const isHybrid = cores.length >= 16;
  const pCoreCount = isHybrid ? 8 : cores.length;

  const core0Saturation = cores[0] >= 92;
  const parkedCount = cores.filter(c => c <= 5).length;

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3.5 shadow-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-blue-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                CPU Core Topology & Thread Scheduler Matrix
              </span>
              {core0Saturation && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40 animate-pulse font-mono">
                  CORE 0 SATURATED
                </span>
              )}
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Hardware thread distribution • Core parking • Intel/AMD affinity assignment
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {parkedCount > 0 && (
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/40 border border-amber-800/60 px-2 py-0.5 rounded">
              {parkedCount} CORES PARKED (C-STATE)
            </span>
          )}
        </div>
      </div>

      {/* Grid of Cores */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5 my-2">
        {cores.map((usage, idx) => {
          const isPCore = idx < pCoreCount;
          const isParked = usage <= 4;
          return (
            <div
              key={idx}
              className={`rounded p-1.5 border flex flex-col justify-between transition-all duration-200 ${
                usage >= 90 
                  ? 'border-rose-500/60 bg-rose-950/20 shadow-[0_0_8px_rgba(244,63,94,0.3)]' 
                  : 'bg-slate-950/80 border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono font-bold text-slate-300">
                  C{idx}
                </span>
                <span className={`text-[8px] px-1 rounded font-mono font-bold ${
                  isPCore ? 'bg-blue-950 text-blue-400 border border-blue-800/60' : 'bg-purple-950 text-purple-400 border border-purple-800/60'
                }`}>
                  {isPCore ? 'P-CORE' : 'E-CORE'}
                </span>
              </div>

              {/* Load Bar */}
              <div className="w-full bg-slate-800 rounded-full h-1 mb-1 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    usage >= 90 
                      ? 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.6)]' 
                      : usage >= 75 
                        ? 'bg-amber-400' 
                        : 'bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.5)]'
                  }`}
                  style={{ width: `${usage}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono font-bold">
                <span className={usage >= 85 ? 'text-rose-400' : 'text-slate-200'}>
                  {usage}%
                </span>
                {isParked ? (
                  <span className="text-[9px] text-slate-500 font-normal">Parked</span>
                ) : (
                  <span className="text-[9px] text-slate-400">{(clockGhz * (isPCore ? 1 : 0.75)).toFixed(1)}G</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Scheduler Diagnostics & Quick Affinity Fix */}
      <div className="bg-slate-950/80 border border-slate-800/80 rounded p-2 mt-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-slate-300 text-[11px]">
          <Zap className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>
            {core0Saturation
              ? 'Main render loop saturated on Core 0. Unpark remaining P-Cores to distribute Direct3D worker tasks.'
              : 'Core thread affinity is balanced across execution engines. No single-core bottleneck.'}
          </span>
        </div>

        <button
          onClick={onOptimizeAffinities}
          className="flex items-center gap-1 px-2.5 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] uppercase tracking-wider transition-all shadow-[0_0_8px_rgba(37,99,235,0.4)] active:scale-95 shrink-0"
        >
          <Sparkles className="w-3 h-3" />
          <span>Auto-Distribute Threads</span>
        </button>
      </div>

    </div>
  );
};
