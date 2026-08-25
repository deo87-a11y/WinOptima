import React from 'react';
import { 
  Activity, 
  Cpu, 
  Tv, 
  Zap, 
  Gauge, 
  Sparkles, 
  Sliders,
  Layers,
  ShieldCheck,
  Laptop,
  MessageSquareCode,
  FileText
} from 'lucide-react';

export type ActiveTabType = 
  | 'dashboard' 
  | 'ai_prompt'
  | 'reports'
  | 'laptop_emulator' 
  | 'cpuz' 
  | 'gpuz' 
  | 'throttlestop' 
  | 'afterburner' 
  | 'optimizer';

interface NavigationTabsProps {
  activeTab: ActiveTabType;
  onSelectTab: (tab: ActiveTabType) => void;
  spikeCount: number;
  cpuThrottling: boolean;
  gpuPowerThrottling: boolean;
  dpcLatency: number;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({
  activeTab,
  onSelectTab,
  spikeCount,
  cpuThrottling,
  gpuPowerThrottling,
  dpcLatency
}) => {
  const tabs = [
    {
      id: 'dashboard' as const,
      label: 'Telemetry HUD',
      sublabel: 'Live Sensors & Matrix',
      icon: Activity,
      badge: dpcLatency > 800 ? `${dpcLatency}µs DPC` : undefined,
      badgeColor: 'bg-rose-950 text-rose-400 border-rose-800',
    },
    {
      id: 'ai_prompt' as const,
      label: 'AI Interactive Copilot',
      sublabel: 'Low-Latency Prompt',
      icon: MessageSquareCode,
      badge: 'FAST AI',
      badgeColor: 'bg-blue-950 text-blue-300 border-blue-800',
    },
    {
      id: 'reports' as const,
      label: 'Custom Reports',
      sublabel: 'Audit & PS1 Export',
      icon: FileText,
      badge: 'EXPORT',
      badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-800',
    },
    {
      id: 'laptop_emulator' as const,
      label: 'Laptop Firmware & XMP',
      sublabel: 'RAM & Voltage Bypass',
      icon: Laptop,
      badge: 'BYPASS ON',
      badgeColor: 'bg-rose-950 text-rose-300 border-rose-800',
    },
    {
      id: 'throttlestop' as const,
      label: 'ThrottleStop (CPU)',
      sublabel: 'PL1/PL2 & Undervolt',
      icon: Zap,
      badge: cpuThrottling ? 'THROTTLING' : 'BD-PROCHOT',
      badgeColor: cpuThrottling ? 'bg-rose-950 text-rose-400 border-rose-800 animate-pulse' : 'bg-slate-800 text-slate-400 border-slate-700',
    },
    {
      id: 'afterburner' as const,
      label: 'MSI Afterburner',
      sublabel: 'Overclock & Power %',
      icon: Gauge,
      badge: gpuPowerThrottling ? 'PWR CAP' : 'OC ACTIVE',
      badgeColor: gpuPowerThrottling ? 'bg-amber-950 text-amber-400 border-amber-800' : 'bg-emerald-950 text-emerald-400 border-emerald-800',
    },
    {
      id: 'optimizer' as const,
      label: 'Kernel & Latency',
      sublabel: 'OS Switches & Tweaks',
      icon: Sparkles,
      badge: spikeCount > 0 ? `${spikeCount} Spikes` : 'Ready',
      badgeColor: spikeCount > 0 ? 'bg-amber-950 text-amber-400 border-amber-800' : 'bg-indigo-950 text-indigo-400 border-indigo-800',
    },
    {
      id: 'cpuz' as const,
      label: 'CPU-Z Architecture',
      sublabel: 'Cores & Cache MSR',
      icon: Cpu,
      badge: 'i9-14900KS',
      badgeColor: 'bg-blue-950 text-blue-400 border-blue-800',
    },
    {
      id: 'gpuz' as const,
      label: 'GPU-Z Engine',
      sublabel: 'VRAM & Sensors',
      icon: Tv,
      badge: 'RTX 4090',
      badgeColor: 'bg-emerald-950 text-emerald-400 border-emerald-800',
    },
  ];

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-1.5 shadow-lg">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-9 gap-1.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-start p-2 rounded-lg border transition-all text-left group relative overflow-hidden ${
                isActive
                  ? 'bg-slate-800 border-blue-500/80 shadow-[0_0_15px_rgba(59,130,246,0.15)] text-white'
                  : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 hover:border-slate-700'
              }`}
            >
              {isActive && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400"></div>
              )}

              <div className="flex items-center justify-between w-full mb-1">
                <div className={`p-1 rounded-md ${
                  isActive ? 'bg-blue-600/20 text-blue-400' : 'bg-slate-900 text-slate-400 group-hover:text-blue-400'
                }`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                {tab.badge && (
                  <span className={`px-1.5 py-0.2 rounded text-[8.5px] font-mono border ${tab.badgeColor}`}>
                    {tab.badge}
                  </span>
                )}
              </div>

              <div className="text-[11px] font-bold font-mono tracking-tight text-white group-hover:text-blue-300 transition-colors truncate w-full">
                {tab.label}
              </div>
              <div className="text-[9.5px] text-slate-500 font-mono truncate w-full mt-0.5">
                {tab.sublabel}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
