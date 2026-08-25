import React, { useState } from 'react';
import { 
  Sparkles, 
  ShieldAlert, 
  Copy, 
  Check, 
  Terminal, 
  FileCode, 
  Sliders, 
  TrendingUp, 
  Info
} from 'lucide-react';
import { AiAnalysisResult, AiSettingRecommendation } from '../types';

interface AiAdvisorProps {
  analysis: AiAnalysisResult | null;
  isLoading: boolean;
  onRefreshDiagnostic: () => void;
  onApplyRecommendation: (rec: AiSettingRecommendation) => void;
}

export const AiAdvisor: React.FC<AiAdvisorProps> = ({
  analysis,
  isLoading,
  onRefreshDiagnostic,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getBottleneckBadge = (type: string) => {
    switch (type) {
      case 'CPU_SINGLE_THREAD':
        return { label: 'CPU Single-Core Bound', color: 'bg-rose-950 text-rose-300 border-rose-800' };
      case 'VRAM_OVERFLOW':
        return { label: 'VRAM Allocation Overflow', color: 'bg-purple-950 text-purple-300 border-purple-800' };
      case 'DPC_LATENCY_SPIKE':
        return { label: 'DPC Driver Latency Spike', color: 'bg-rose-950 text-rose-300 border-rose-800' };
      case 'THERMAL_THROTTLE':
        return { label: 'Thermal Throttling Active', color: 'bg-rose-950 text-rose-300 border-rose-800' };
      case 'DISK_IO_STALL':
        return { label: 'Storage / Shader I/O Stall', color: 'bg-amber-950 text-amber-300 border-amber-800' };
      default:
        return { label: 'Balanced Performance', color: 'bg-emerald-950 text-emerald-300 border-emerald-800' };
    }
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3.5 shadow-md">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                AI Kernel Diagnostic & Setting Recommendations
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-950 text-blue-400 border border-blue-800/80 uppercase">
                {analysis?.engine || 'GEMINI-3.7-FLASH'}
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Deep telemetry analysis, spike root cause isolation, and Windows registry tuning
            </div>
          </div>
        </div>

        <button
          onClick={onRefreshDiagnostic}
          disabled={isLoading}
          className="flex items-center gap-1.5 px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_10px_rgba(37,99,235,0.4)] active:scale-95 disabled:opacity-50"
        >
          <Sparkles className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
          <span>{isLoading ? 'Diagnosing...' : 'Re-Analyze Telemetry'}</span>
        </button>
      </div>

      {isLoading ? (
        <div className="py-10 flex flex-col items-center justify-center text-center">
          <div className="w-8 h-8 rounded-full border-2 border-blue-500 border-t-transparent animate-spin mb-2" />
          <h3 className="text-xs font-bold text-slate-200 uppercase font-mono">Evaluating Kernel Telemetry & Traces...</h3>
          <p className="text-[11px] text-slate-400 max-w-sm mt-1 font-mono">
            Analyzing DPC ISR latency, per-core thread distribution, page faults, and Direct3D queue depth.
          </p>
        </div>
      ) : !analysis ? (
        <div className="py-8 text-center flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center mb-2 border border-blue-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Ready for AI Telemetry Diagnostic</h3>
          <p className="text-[11px] text-slate-400 max-w-md mt-1 mb-3">
            Inspect real-time resource spikes and receive exact Windows Registry, PowerShell, and GPU driver optimizations.
          </p>
          <button
            onClick={onRefreshDiagnostic}
            className="px-3.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(37,99,235,0.4)] transition-all active:scale-95"
          >
            Run Diagnostic Now
          </button>
        </div>
      ) : (
        <div className="space-y-4 pt-3">
          
          {/* Executive Summary Banner */}
          <div className="bg-slate-900/80 border border-blue-500/50 rounded-lg p-3 shadow-[inset_0_0_20px_rgba(59,130,246,0.1)] flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${getBottleneckBadge(analysis.bottleneckType).color}`}>
                  {getBottleneckBadge(analysis.bottleneckType).label}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">
                  SEVERITY: <strong className="text-white">{analysis.severity}</strong>
                </span>
              </div>
              <p className="text-[11px] text-slate-200 leading-relaxed font-sans">
                {analysis.summary}
              </p>
            </div>

            <div className="bg-blue-950/40 border border-blue-800/60 rounded p-2 text-center shrink-0 w-full md:w-auto">
              <div className="text-[9px] text-slate-400 uppercase font-bold tracking-wider">Estimated Gain</div>
              <div className="text-sm font-black text-blue-400 tracking-tight font-mono">
                {analysis.estimatedPerformanceGain}
              </div>
            </div>
          </div>

          {/* Diagnosed Issues Breakdown */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <ShieldAlert className="w-3 h-3 text-rose-400" />
              <span>Diagnosed Bottlenecks & Root Causes</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {analysis.diagnosedIssues.map((issue, idx) => (
                <div key={idx} className="bg-slate-950/80 border border-slate-800 rounded p-2.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                      <span className="px-1.5 py-0.2 rounded bg-slate-800 text-[9px] font-mono text-blue-400">
                        {issue.component}
                      </span>
                      {issue.issueTitle}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                    {issue.rootCause}
                  </p>
                  <div className="text-[10px] text-rose-300 bg-rose-950/30 border border-rose-900/50 p-1.5 rounded font-mono">
                    <strong>IMPACT:</strong> {issue.impact}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Recommended Windows & Driver Settings */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
              <Sliders className="w-3 h-3 text-blue-400" />
              <span>Recommended Windows & Driver Settings</span>
            </div>

            <div className="space-y-2">
              {analysis.recommendedSettings.map((rec, idx) => {
                const borderColors = ['border-l-2 border-amber-500', 'border-l-2 border-blue-500', 'border-l-2 border-emerald-500', 'border-l-2 border-purple-500'];
                const stripeClass = borderColors[idx % borderColors.length];
                return (
                  <div 
                    key={rec.id}
                    className={`bg-slate-950/80 border border-slate-800 hover:border-slate-700 rounded p-3 transition-all ${stripeClass}`}
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1.5 mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-slate-900 text-slate-300 border border-slate-700">
                          {rec.category.replace(/_/g, ' ')}
                        </span>
                        <h4 className="text-xs font-bold text-slate-100">{rec.title}</h4>
                      </div>

                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                        rec.riskLevel === 'SAFE' ? 'bg-emerald-950 text-emerald-300 border border-emerald-800' :
                        rec.riskLevel === 'LOW_RISK' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                        'bg-amber-950 text-amber-300 border border-amber-800'
                      }`}>
                        {rec.riskLevel}
                      </span>
                    </div>

                    <p className="text-[11px] text-slate-300 mb-1.5 leading-relaxed font-sans">
                      {rec.actionDescription}
                    </p>

                    <div className="bg-slate-900/90 border border-slate-800 rounded p-1.5 text-[10px] font-mono text-emerald-400 flex items-center gap-1 mb-2">
                      <TrendingUp className="w-3 h-3 shrink-0 text-emerald-400" />
                      <span><strong>Benefit:</strong> {rec.expectedBenefit}</span>
                    </div>

                    {/* PowerShell Snippet */}
                    {rec.powershellCommand && (
                      <div className="bg-slate-950 border border-slate-800 rounded p-1.5 font-mono text-[10px] text-blue-300 flex items-center justify-between gap-2 overflow-x-auto">
                        <div className="flex items-center gap-1.5 truncate">
                          <Terminal className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{rec.powershellCommand}</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(rec.powershellCommand || '', rec.id)}
                          className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-mono flex items-center gap-1 shrink-0 transition-all border border-slate-700 active:scale-95"
                        >
                          {copiedId === rec.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                          <span>{copiedId === rec.id ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    )}

                    {rec.registryKey && (
                      <div className="mt-1.5 bg-slate-950 border border-slate-800 rounded p-1.5 font-mono text-[10px] text-purple-300 flex items-center justify-between gap-2 overflow-x-auto">
                        <div className="flex items-center gap-1.5 truncate">
                          <FileCode className="w-3 h-3 text-slate-500 shrink-0" />
                          <span className="truncate">{rec.registryKey}</span>
                        </div>
                        <button
                          onClick={() => copyToClipboard(rec.registryKey || '', `reg_${rec.id}`)}
                          className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-[10px] font-mono flex items-center gap-1 shrink-0 transition-all border border-slate-700 active:scale-95"
                        >
                          {copiedId === `reg_${rec.id}` ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                          <span>{copiedId === `reg_${rec.id}` ? 'Copied' : 'Copy Key'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Workload Specific Pro-Tips */}
          {analysis.workloadSpecificTips?.length > 0 && (
            <div className="bg-slate-950/60 border border-slate-800/80 rounded p-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1">
                <Info className="w-3 h-3 text-blue-400" />
                <span>Workflow-Specific Kernel Tuning</span>
              </div>
              <ul className="space-y-1 text-[11px] text-slate-300 font-sans">
                {analysis.workloadSpecificTips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-blue-400 font-bold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
