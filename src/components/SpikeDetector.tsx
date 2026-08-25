import React from 'react';
import { 
  ShieldAlert, 
  Flame, 
  Activity, 
  Layers, 
  HardDrive, 
  AlertTriangle, 
  Zap, 
  Clock, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { SpikeEvent } from '../types';

interface SpikeDetectorProps {
  spikes: SpikeEvent[];
  onApplySpikeFix?: (spike: SpikeEvent) => void;
}

export const SpikeDetector: React.FC<SpikeDetectorProps> = ({ spikes, onApplySpikeFix }) => {
  const getSpikeIcon = (type: SpikeEvent['type']) => {
    switch (type) {
      case 'VRAM_OVERFLOW':
        return <Layers className="w-3.5 h-3.5 text-purple-400" />;
      case 'DPC_INTERRUPT':
        return <Activity className="w-3.5 h-3.5 text-rose-400" />;
      case 'THERMAL_THROTTLE':
        return <Flame className="w-3.5 h-3.5 text-rose-400 animate-bounce" />;
      case 'DISK_STALL':
        return <HardDrive className="w-3.5 h-3.5 text-amber-400" />;
      case 'CPU_SPIKE':
        return <Zap className="w-3.5 h-3.5 text-blue-400" />;
      default:
        return <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />;
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3.5 shadow-md flex flex-col h-full">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Spike Anomaly Diagnostic Feed
              </span>
              <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                spikes.length > 0 ? 'bg-rose-950 text-rose-300 border border-rose-800/80' : 'bg-emerald-950 text-emerald-300 border border-emerald-800/80'
              }`}>
                {spikes.length} DETECTED
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Live detection of frame stutters, DPC driver latency & VRAM overflow
            </div>
          </div>
        </div>
      </div>

      {spikes.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-slate-800/80 rounded text-center">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-1.5 border border-emerald-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <h4 className="text-xs font-bold text-slate-200 uppercase font-mono">No Resource Spikes Detected</h4>
          <p className="text-[10px] text-slate-400 max-w-xs mt-1 font-mono">
            Frame pacing is stable. DPC latency is well within 250µs budget.
          </p>
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {spikes.slice().reverse().map(spike => (
            <div
              key={spike.id}
              className="bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded p-2.5 transition-all flex flex-col gap-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1 rounded bg-slate-900 border border-slate-800">
                    {getSpikeIcon(spike.type)}
                  </div>
                  <div>
                    <h4 className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                      {spike.title}
                      <span className="text-[9px] font-mono text-rose-400 bg-rose-950/60 border border-rose-900 px-1 rounded">
                        {spike.metricValue}
                      </span>
                    </h4>
                    <span className="text-[9px] text-slate-500 font-mono flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {new Date(spike.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>

                <span className={`px-1.5 py-0.2 rounded text-[8px] font-mono font-bold uppercase ${
                  spike.severity === 'CRITICAL' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                  spike.severity === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                  'bg-blue-950 text-blue-300 border border-blue-800'
                }`}>
                  {spike.severity}
                </span>
              </div>

              <p className="text-[11px] text-slate-300 bg-slate-900/60 p-1.5 rounded border border-slate-800/60 font-sans">
                {spike.description}
              </p>

              {/* Fix recommendation */}
              <div className="flex items-center justify-between text-[10px] pt-0.5">
                <div className="text-blue-400 font-medium truncate flex items-center gap-1 font-mono">
                  <Sparkles className="w-3 h-3 shrink-0 text-blue-400" />
                  <span className="truncate">{spike.suggestedFix}</span>
                </div>
                {onApplySpikeFix && (
                  <button
                    onClick={() => onApplySpikeFix(spike)}
                    className="ml-2 px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-[9px] uppercase tracking-wider shrink-0 transition-all active:scale-95 flex items-center gap-1 shadow-[0_0_6px_rgba(37,99,235,0.4)]"
                  >
                    <span>Fix</span>
                    <ChevronRight className="w-2.5 h-2.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
