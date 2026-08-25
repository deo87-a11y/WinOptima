import React from 'react';
import { Tv, Gauge, Zap, Flame, Shield, Activity, HardDrive, Cpu } from 'lucide-react';
import { GpuZInfo, TelemetrySnapshot } from '../types';

interface GpuZViewProps {
  telemetry: TelemetrySnapshot;
}

export const GpuZView: React.FC<GpuZViewProps> = ({ telemetry }) => {
  const gpuInfo: GpuZInfo = {
    name: telemetry.gpu.name || 'NVIDIA GeForce RTX 4080 (16GB)',
    gpuCode: 'AD103-300-A1',
    revision: 'A1',
    technology: '4 nm (TSMC 4N FinFET)',
    dieSize: '379 mm²',
    transistors: '45,900M',
    biosVersion: '95.03.2B.00.44 (UEFI)',
    subvendor: 'MSI Gaming X Trio / ROG Strix',
    busInterface: 'PCIe x16 4.0 @ x16 4.0',
    shaders: '9728 Unified / 304 TMUs / 112 ROPs / 76 RT Cores',
    directX: '12 (12_2) Ultimate',
    pixelFillrate: '286.7 GPixel/s',
    textureFillrate: '778.2 GTexel/s',
    memoryType: 'GDDR6X (Micron)',
    busWidth: '256 bit',
    bandwidth: '716.8 GB/s',
    memorySize: `${telemetry.gpu.vramTotalMb || 16384} MB`,
    gpuClockMhz: Math.round(2205 + (telemetry.gpu.usage * 3.4)),
    memoryClockMhz: 1400,
    boostClockMhz: 2550,
    driverVersion: '566.14 DCH / Win11 64',
  };

  const vramPercent = Math.round((telemetry.gpu.vramUsedMb / telemetry.gpu.vramTotalMb) * 100);

  return (
    <div className="space-y-6">
      {/* Top Banner / GPU-Z Style Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-lg bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">{gpuInfo.name}</h2>
              <span className="px-2 py-0.5 bg-emerald-950/80 border border-emerald-800 text-emerald-400 text-[11px] font-mono rounded">
                {gpuInfo.gpuCode}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">Driver: {gpuInfo.driverVersion}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">GPU Edge / HotSpot</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              {telemetry.gpu.temperatureC}°C / <span className="text-rose-400">{telemetry.gpu.hotspotTempC}°C</span>
            </div>
          </div>
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">Board Power</div>
            <div className="text-sm font-mono font-bold text-amber-400">{telemetry.gpu.powerWatts} W</div>
          </div>
          <div className="px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-right">
            <div className="text-[10px] text-slate-500 font-mono uppercase">VRAM Allocation</div>
            <div className="text-sm font-mono font-bold text-indigo-400">
              {(telemetry.gpu.vramUsedMb / 1024).toFixed(1)} / {(telemetry.gpu.vramTotalMb / 1024).toFixed(0)} GB
            </div>
          </div>
        </div>
      </div>

      {/* Main GPU-Z Specs & Live Sensor Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Architectural Specifications */}
        <div className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-emerald-400" /> Graphics Processor Spec
              </span>
              <span className="text-[11px] font-mono text-slate-500">{gpuInfo.technology}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">GPU Variant:</span>
                <span className="text-slate-200 ml-2 font-medium">{gpuInfo.gpuCode}</span>
              </div>
              <div>
                <span className="text-slate-500">Revision:</span>
                <span className="text-slate-200 ml-2 font-medium">{gpuInfo.revision}</span>
              </div>
              <div>
                <span className="text-slate-500">Die Size:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.dieSize}</span>
              </div>
              <div>
                <span className="text-slate-500">Transistors:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.transistors}</span>
              </div>
              <div>
                <span className="text-slate-500">BIOS Version:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.biosVersion}</span>
              </div>
              <div>
                <span className="text-slate-500">Subvendor:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.subvendor}</span>
              </div>
              <div>
                <span className="text-slate-500">Bus Interface:</span>
                <span className="text-emerald-400 ml-2 font-bold">{gpuInfo.busInterface}</span>
              </div>
              <div>
                <span className="text-slate-500">DirectX Support:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.directX}</span>
              </div>
            </div>

            {/* Shaders & Fillrates */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">Shaders / SMs:</span>
                <div className="text-slate-200 font-semibold mt-0.5">{gpuInfo.shaders}</div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-slate-500">Pixel Fillrate:</span>
                  <span className="text-slate-200 ml-2">{gpuInfo.pixelFillrate}</span>
                </div>
                <div>
                  <span className="text-slate-500">Texture Fillrate:</span>
                  <span className="text-slate-200 ml-2">{gpuInfo.textureFillrate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* VRAM / Memory Specs */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-indigo-400" /> Framebuffer & Memory Subsystem
              </span>
              <span className="text-[11px] font-mono text-indigo-400 font-bold">{gpuInfo.memoryType}</span>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs font-mono">
              <div>
                <span className="text-slate-500">Memory Type:</span>
                <span className="text-slate-200 ml-2 font-bold">{gpuInfo.memoryType}</span>
              </div>
              <div>
                <span className="text-slate-500">Bus Width:</span>
                <span className="text-slate-200 ml-2 font-bold">{gpuInfo.busWidth}</span>
              </div>
              <div>
                <span className="text-slate-500">Bandwidth:</span>
                <span className="text-emerald-400 ml-2 font-bold">{gpuInfo.bandwidth}</span>
              </div>
              <div>
                <span className="text-slate-500">Memory Size:</span>
                <span className="text-slate-200 ml-2">{gpuInfo.memorySize}</span>
              </div>
            </div>

            {/* VRAM Bar */}
            <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">VRAM Allocation ({vramPercent}%)</span>
                <span className="text-indigo-400 font-bold">{telemetry.gpu.vramUsedMb} / {telemetry.gpu.vramTotalMb} MB</span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
                <div 
                  className={`h-full transition-all duration-300 ${vramPercent > 90 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                  style={{ width: `${vramPercent}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live GPU Sensors & Clocks */}
        <div className="space-y-6">
          {/* Live Sensor Gauges (GPU-Z Sensors Tab Style) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> GPU-Z Real-Time Sensor Telemetry
              </span>
              <span className="text-[11px] font-mono text-emerald-400 font-bold">1000 Hz Polling</span>
            </div>

            <div className="space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">GPU Core Clock:</span>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold text-sm">{gpuInfo.gpuClockMhz} MHz</span>
                  <span className="text-slate-600 text-[10px]">Boost: {gpuInfo.boostClockMhz} MHz</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">GPU Memory Clock:</span>
                <span className="text-indigo-400 font-bold text-sm">{gpuInfo.memoryClockMhz} MHz (22.4 Gbps)</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">GPU Temperature (Edge):</span>
                <span className={`font-bold text-sm ${telemetry.gpu.temperatureC > 80 ? 'text-rose-400' : 'text-emerald-400'}`}>
                  {telemetry.gpu.temperatureC.toFixed(1)} °C
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">GPU Hot Spot Temperature:</span>
                <span className={`font-bold text-sm ${telemetry.gpu.hotspotTempC > 90 ? 'text-rose-400' : 'text-amber-400'}`}>
                  {telemetry.gpu.hotspotTempC.toFixed(1)} °C
                </span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">Fan Speed (Tachometer):</span>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400 font-bold text-sm">{telemetry.gpu.fanRpmPercent}%</span>
                  <span className="text-slate-500 text-[10px]">({Math.round(telemetry.gpu.fanRpmPercent * 28)} RPM)</span>
                </div>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">Board Power Draw (TGP):</span>
                <span className="text-amber-400 font-bold text-sm">{telemetry.gpu.powerWatts} W (Max 320 W)</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">GPU Core Voltage (VDDC):</span>
                <span className="text-slate-200 font-bold text-sm">1.025 V</span>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-950/70 rounded-lg border border-slate-800">
                <span className="text-slate-400">Video Engine (NVENC/NVDEC):</span>
                <span className="text-slate-300 font-bold text-sm">{telemetry.gpu.videoEngineUsage}%</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
