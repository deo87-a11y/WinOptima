import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { TelemetrySnapshot, SpikeEvent } from '../types';
import { Activity, ShieldAlert } from 'lucide-react';

interface LiveChartsProps {
  history: TelemetrySnapshot[];
  recentSpikes: SpikeEvent[];
}

export const LiveCharts: React.FC<LiveChartsProps> = ({ history, recentSpikes }) => {
  const [timeWindow, setTimeWindow] = useState<number>(60); // 60s, 180s, 300s
  const [activeMetrics, setActiveMetrics] = useState({
    cpu: true,
    gpu: true,
    vram: true,
    dpc: true,
    disk: false,
    stutter: false,
  });

  // Prepare chart data
  const data = history.slice(-timeWindow).map((item, idx) => {
    const timeStr = new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const vramPct = Math.round((item.gpu.vramUsedMb / item.gpu.vramTotalMb) * 100);
    return {
      index: idx,
      time: timeStr,
      timestamp: item.timestamp,
      cpu: item.cpu.overallUsage,
      gpu: item.gpu.usage,
      vram: vramPct,
      dpc: Math.round(item.dpcLatencyUs / 20), // Normalized for 0-100 chart scale (2000us = 100)
      rawDpc: item.dpcLatencyUs,
      disk: item.disk.activePercent,
      stutter: item.microStutterIndex,
    };
  });

  const toggleMetric = (key: keyof typeof activeMetrics) => {
    setActiveMetrics(prev => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3.5 shadow-md">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
        
        {/* Title and live status */}
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-blue-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Telemetry Oscilloscope & Spike Stream
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              1000Hz hardware sampling • kernel DPC interrupt logging
            </div>
          </div>
        </div>

        {/* Controls & Metric Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Time Window Buttons */}
          <div className="flex items-center bg-slate-950/80 border border-slate-800 rounded p-0.5">
            {[
              { label: '60s', val: 60 },
              { label: '3m', val: 180 },
              { label: '5m', val: 300 },
            ].map(btn => (
              <button
                key={btn.val}
                onClick={() => setTimeWindow(btn.val)}
                className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded transition-all ${
                  timeWindow === btn.val
                    ? 'bg-blue-600 text-white shadow-[0_0_8px_rgba(37,99,235,0.4)]'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Metric Toggles */}
          <div className="flex items-center gap-1 flex-wrap">
            <button
              onClick={() => toggleMetric('cpu')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.cpu
                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/40 shadow-[0_0_6px_rgba(59,130,246,0.3)]'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              CPU %
            </button>

            <button
              onClick={() => toggleMetric('gpu')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.gpu
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/40 shadow-[0_0_6px_rgba(16,185,129,0.3)]'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              GPU %
            </button>

            <button
              onClick={() => toggleMetric('vram')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.vram
                  ? 'bg-purple-500/10 text-purple-400 border-purple-500/40 shadow-[0_0_6px_rgba(168,85,247,0.3)]'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              VRAM %
            </button>

            <button
              onClick={() => toggleMetric('dpc')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.dpc
                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/40 shadow-[0_0_6px_rgba(244,63,94,0.3)]'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              DPC µs
            </button>

            <button
              onClick={() => toggleMetric('disk')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.disk
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/40'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              Disk
            </button>

            <button
              onClick={() => toggleMetric('stutter')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border transition-all ${
                activeMetrics.stutter
                  ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/40'
                  : 'bg-slate-950/50 text-slate-500 border-slate-800'
              }`}
            >
              Stutter
            </button>
          </div>

        </div>

      </div>

      {/* Chart Canvas */}
      <div className="h-60 sm:h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="gpuGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="vramGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="dpcGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.5} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="diskGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="stutterGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" opacity={0.6} vertical={false} />

            <XAxis 
              dataKey="time" 
              stroke="#475569" 
              fontSize={10} 
              fontFamily="monospace"
              tickLine={false} 
              interval="preserveStartEnd"
            />
            <YAxis 
              stroke="#475569" 
              fontSize={10} 
              fontFamily="monospace"
              domain={[0, 100]} 
              tickFormatter={(v) => `${v}%`} 
              tickLine={false} 
              axisLine={false}
            />

            {/* Threshold Line at 90% */}
            <ReferenceLine y={90} stroke="#f43f5e" strokeDasharray="3 3" strokeOpacity={0.7} label={{ value: 'CRITICAL 90%', fill: '#f43f5e', fontSize: 9, position: 'top' }} />

            <Tooltip
              contentStyle={{
                backgroundColor: '#0a0a0b',
                borderColor: '#334155',
                borderRadius: '0.375rem',
                fontSize: '11px',
                fontFamily: 'monospace',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.8)',
              }}
              formatter={(val: any, name: string, item: any) => {
                if (name === 'dpc') return [`${item.payload.rawDpc} µs`, 'DPC ISR'];
                if (name === 'cpu') return [`${val}%`, 'CPU Core'];
                if (name === 'gpu') return [`${val}%`, 'GPU Load'];
                if (name === 'vram') return [`${val}%`, 'VRAM'];
                if (name === 'disk') return [`${val}%`, 'NVMe I/O'];
                if (name === 'stutter') return [`${val}/100`, 'Stutter Score'];
                return [`${val}`, name];
              }}
            />

            {activeMetrics.cpu && (
              <Area
                type="monotone"
                dataKey="cpu"
                name="cpu"
                stroke="#3b82f6"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#cpuGradient)"
                isAnimationActive={false}
              />
            )}

            {activeMetrics.gpu && (
              <Area
                type="monotone"
                dataKey="gpu"
                name="gpu"
                stroke="#10b981"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#gpuGradient)"
                isAnimationActive={false}
              />
            )}

            {activeMetrics.vram && (
              <Area
                type="monotone"
                dataKey="vram"
                name="vram"
                stroke="#a855f7"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#vramGradient)"
                isAnimationActive={false}
              />
            )}

            {activeMetrics.dpc && (
              <Area
                type="monotone"
                dataKey="dpc"
                name="dpc"
                stroke="#f43f5e"
                strokeWidth={1.5}
                fillOpacity={1}
                fill="url(#dpcGradient)"
                isAnimationActive={false}
              />
            )}

            {activeMetrics.disk && (
              <Area
                type="monotone"
                dataKey="disk"
                name="disk"
                stroke="#f59e0b"
                strokeWidth={1.2}
                fillOpacity={1}
                fill="url(#diskGradient)"
                isAnimationActive={false}
              />
            )}

            {activeMetrics.stutter && (
              <Area
                type="monotone"
                dataKey="stutter"
                name="stutter"
                stroke="#6366f1"
                strokeWidth={1.2}
                fillOpacity={1}
                fill="url(#stutterGradient)"
                isAnimationActive={false}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* High Density Footer Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2.5 pt-2 border-t border-slate-800/80 text-[10px] font-mono">
        <div className="flex items-center gap-3 text-slate-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-blue-500" /> CPU Core
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-emerald-500" /> GPU Core
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-purple-500" /> VRAM
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded bg-rose-500" /> DPC Latency
          </span>
        </div>

        {recentSpikes.length > 0 && (
          <div className="flex items-center gap-1 text-rose-400 font-semibold bg-rose-950/40 border border-rose-800/60 px-2 py-0.5 rounded">
            <ShieldAlert className="w-3 h-3" />
            <span>Spike: {recentSpikes[recentSpikes.length - 1].title}</span>
          </div>
        )}
      </div>

    </div>
  );
};
