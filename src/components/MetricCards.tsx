import React from 'react';
import { 
  Cpu, 
  Tv, 
  HardDrive, 
  Layers, 
  Zap, 
  Flame, 
  ShieldAlert, 
  Activity
} from 'lucide-react';
import { TelemetrySnapshot } from '../types';

interface MetricCardsProps {
  telemetry: TelemetrySnapshot;
  onSelectMetric?: (metricKey: string) => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ telemetry, onSelectMetric }) => {
  const { cpu, gpu, memory, disk, dpcLatencyUs, microStutterIndex } = telemetry;

  // Helpers for status colors
  const getLoadColor = (usage: number) => {
    if (usage >= 90) return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
    if (usage >= 75) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-blue-400 bg-blue-500/10 border-blue-500/30';
  };

  const getDpcColor = (latency: number) => {
    if (latency >= 1000) return 'text-rose-400 bg-rose-500/10 border-rose-500/40 animate-pulse';
    if (latency >= 400) return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  };

  const vramPercent = Math.round((gpu.vramUsedMb / gpu.vramTotalMb) * 100);
  const ramPercent = Math.round((memory.usedMb / memory.totalMb) * 100);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2.5">
      
      {/* CPU CARD */}
      <div 
        onClick={() => onSelectMetric?.('cpu')}
        className="bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-blue-500" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">CPU Core</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getLoadColor(cpu.overallUsage)}`}>
            {cpu.overallUsage}%
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>{cpu.clockGhz.toFixed(2)} GHz</span>
          <span className="text-[10px] text-slate-400 font-normal">{cpu.cores.length}T Active</span>
        </div>

        {/* High Density Glowing Progress Bar */}
        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              cpu.overallUsage > 85 ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : 'bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]'
            }`}
            style={{ width: `${Math.min(cpu.overallUsage, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <Flame className={`w-3 h-3 ${cpu.temperatureC >= 85 ? 'text-rose-400 animate-bounce' : 'text-emerald-400'}`} />
            {cpu.temperatureC}°C
          </span>
          {cpu.isThrottling ? (
            <span className="text-[9px] font-semibold text-rose-400 bg-rose-950/80 border border-rose-800 px-1 rounded flex items-center gap-0.5">
              <ShieldAlert className="w-2.5 h-2.5" /> PROCHOT
            </span>
          ) : (
            <span className="text-[10px] text-emerald-400">NORMAL</span>
          )}
        </div>
      </div>

      {/* GPU CARD */}
      <div 
        onClick={() => onSelectMetric?.('gpu')}
        className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Tv className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">GPU Engine</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getLoadColor(gpu.usage)}`}>
            {gpu.usage}%
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>{gpu.powerWatts}W TGP</span>
          <span className="text-[10px] text-slate-400 font-normal">{gpu.fanRpmPercent}% Fan</span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-emerald-500 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(16,185,129,0.5)]"
            style={{ width: `${Math.min(gpu.usage, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <Flame className="w-3 h-3 text-emerald-400" />
            {gpu.temperatureC}°C
          </span>
          <span className="text-[10px] text-slate-400">Hot: {gpu.hotspotTempC}°C</span>
        </div>
      </div>

      {/* VRAM CARD */}
      <div 
        onClick={() => onSelectMetric?.('vram')}
        className="bg-slate-900/50 border border-slate-800 hover:border-purple-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-purple-400" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Video Memory</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getLoadColor(vramPercent)}`}>
            {vramPercent}%
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>{(gpu.vramUsedMb / 1024).toFixed(1)} / {(gpu.vramTotalMb / 1024).toFixed(0)} GB</span>
          <span className="text-[10px] text-slate-400 font-normal">GDDR6X</span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              vramPercent >= 92 ? 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.8)] animate-pulse' : 'bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]'
            }`}
            style={{ width: `${Math.min(vramPercent, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>Free: {Math.max(0, Math.round((gpu.vramTotalMb - gpu.vramUsedMb)/1024))} GB</span>
          {vramPercent >= 95 ? (
            <span className="text-[9px] font-bold text-rose-400 bg-rose-950/80 border border-rose-800 px-1 rounded">
              SPILLOVER
            </span>
          ) : (
            <span className="text-[10px] text-emerald-400">DEDICATED</span>
          )}
        </div>
      </div>

      {/* RAM CARD */}
      <div 
        onClick={() => onSelectMetric?.('memory')}
        className="bg-slate-900/50 border border-slate-800 hover:border-blue-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">System RAM</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getLoadColor(ramPercent)}`}>
            {ramPercent}%
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>{(memory.usedMb / 1024).toFixed(1)} / {(memory.totalMb / 1024).toFixed(0)} GB</span>
          <span className="text-[10px] text-slate-400 font-normal">DDR5</span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-blue-500 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(59,130,246,0.5)]"
            style={{ width: `${Math.min(ramPercent, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>Standby: {(memory.standbyMb / 1024).toFixed(1)} GB</span>
          <span>{memory.pageFaultsPerSec} flt/s</span>
        </div>
      </div>

      {/* DISK I/O CARD */}
      <div 
        onClick={() => onSelectMetric?.('disk')}
        className="bg-slate-900/50 border border-slate-800 hover:border-amber-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">NVMe I/O</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getLoadColor(disk.activePercent)}`}>
            {disk.activePercent}%
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>R:{disk.readMbPerSec} W:{disk.writeMbPerSec} <span className="text-[10px] text-slate-400 font-normal">MB/s</span></span>
          <span className="text-[10px] text-slate-400 font-normal">{disk.responseTimeMs.toFixed(1)}ms</span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className="h-full bg-amber-500 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]"
            style={{ width: `${Math.min(disk.activePercent, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>Queue: {disk.queueLength.toFixed(1)}</span>
          <span className="text-emerald-400">DIRECTSTORAGE</span>
        </div>
      </div>

      {/* DPC LATENCY / STUTTER INDEX */}
      <div 
        onClick={() => onSelectMetric?.('latency')}
        className="bg-slate-900/50 border border-slate-800 hover:border-emerald-500/50 rounded-lg p-3 shadow-md transition-all cursor-pointer group relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">DPC Latency</span>
          </div>
          <span className={`px-1.5 py-0.2 rounded text-[11px] font-mono font-bold border ${getDpcColor(dpcLatencyUs)}`}>
            {dpcLatencyUs} µs
          </span>
        </div>

        <div className="text-sm font-mono font-bold text-white mb-1.5 flex items-baseline justify-between">
          <span>{dpcLatencyUs < 250 ? 'Ultra Low' : dpcLatencyUs < 600 ? 'Moderate' : 'High Latency'}</span>
          <span className="text-[10px] text-slate-400 font-normal">&lt;250µs target</span>
        </div>

        <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden mb-2">
          <div 
            className={`h-full rounded-full transition-all duration-300 ${
              dpcLatencyUs > 1000 ? 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.5)]' : dpcLatencyUs > 400 ? 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]' : 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]'
            }`}
            style={{ width: `${Math.min((dpcLatencyUs / 2000) * 100, 100)}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
          <span>Stutter: {microStutterIndex}/100</span>
          <span className={microStutterIndex > 50 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>
            {microStutterIndex > 50 ? 'STUTTERING' : 'OPTIMAL'}
          </span>
        </div>
      </div>

    </div>
  );
};
