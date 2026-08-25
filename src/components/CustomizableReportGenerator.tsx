import React, { useState } from 'react';
import {
  FileText,
  Download,
  Copy,
  Check,
  Sparkles,
  Sliders,
  ShieldAlert,
  Terminal,
  Activity,
  Zap,
  TrendingUp,
  Award,
  Layers,
  Cpu,
  Tv,
  Printer,
  ChevronRight,
  FileCode
} from 'lucide-react';
import { 
  WindowsTelemetry, 
  LaptopFirmwareModel, 
  MemoryXmpState, 
  CustomReportConfig, 
  GeneratedCustomReport 
} from '../types';

interface CustomizableReportGeneratorProps {
  telemetry: WindowsTelemetry;
  selectedLaptop: LaptopFirmwareModel;
  memoryState: MemoryXmpState;
  onApplyPowerShell?: (script: string) => void;
}

export const CustomizableReportGenerator: React.FC<CustomizableReportGeneratorProps> = ({
  telemetry,
  selectedLaptop,
  memoryState,
  onApplyPowerShell
}) => {
  const [config, setConfig] = useState<CustomReportConfig>({
    title: `${selectedLaptop.name} - Performance & Latency Audit`,
    workloadTarget: 'Esports 1% Lows & Sub-100µs DPC Latency',
    detailLevel: 'deep_kernel',
    includeTelemetryScorecard: true,
    includeBottleneckBreakdown: true,
    includeLaptopFirmwareStatus: true,
    includeKernelSwitchboardStatus: true,
    includeProcessAffinityAudit: true,
    includeAutomatedPowershellScript: true,
    includeBenchmarkProjections: true,
    customNotes: `Tested with ${selectedLaptop.cpuModel}, ${selectedLaptop.gpuModel}, ${memoryState.installedCapacityGb}GB ${memoryState.memoryType}-${memoryState.dramFrequencyMhz}`
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<GeneratedCustomReport | null>(null);
  const [copiedType, setCopiedType] = useState<'md' | 'ps1' | 'reg' | null>(null);
  const [activeTab, setActiveTab] = useState<'visual' | 'markdown' | 'powershell' | 'registry'>('visual');

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/gemini/generate-custom-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reportConfig: config,
          telemetry,
          laptopFirmware: selectedLaptop,
          memoryState,
          topProcesses: telemetry.topProcesses
        })
      });

      const json = await res.json();
      if (json.success && json.data) {
        setGeneratedReport(json.data);
      }
    } catch (err) {
      console.error('Report generation error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, type: 'md' | 'ps1' | 'reg') => {
    navigator.clipboard.writeText(text);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const downloadFile = (content: string, fileName: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Customizable Hardware & OS Performance Report Generator
              </h2>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                AUDIT ENGINE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Tailor scope, diagnostic depth, and benchmark projections for export to Markdown, PDF, and PowerShell.
            </p>
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          disabled={isGenerating}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_12px_rgba(16,185,129,0.4)] disabled:opacity-50 active:scale-95 shrink-0"
        >
          <Sparkles className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? 'Generating Report...' : 'Build Custom Report'}</span>
        </button>
      </div>

      {/* Configuration Builder Panel */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3.5 shadow-md space-y-3">
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 border-b border-slate-800 pb-2">
          <Sliders className="w-3.5 h-3.5 text-blue-400" />
          <span>Report Customization & Target Constraints</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Workload Target */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Target Workload Scope</label>
            <select
              value={config.workloadTarget}
              onChange={(e) => setConfig({ ...config, workloadTarget: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-xs text-white font-mono focus:border-blue-500 focus:outline-none"
            >
              <option value="Esports 1% Lows & Sub-100µs DPC Latency">Competitive Gaming (CS2, Valorant, Apex)</option>
              <option value="Audio Production & DAW Low Latency">Music Production & DAW (Ableton, FL Studio, Pro Tools)</option>
              <option value="4K Video Editing & High-Bitrate Render">4K/8K Video Editing (DaVinci Resolve, Premiere)</option>
              <option value="3D Rendering & Unreal Engine 5 Shader Comp">3D Rendering & Game Dev (Blender, UE5)</option>
              <option value="Laptop Battery & Quiet Acoustic Profile">Laptop Thermal & Battery Efficiency Profile</option>
              <option value="Extreme DDR5 Sub-Timing & PMIC Voltage Bypass">DDR5 PMIC Memory & Voltage Tuning</option>
            </select>
          </div>

          {/* Diagnostic Depth */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Diagnostic Detail Level</label>
            <div className="grid grid-cols-3 gap-1">
              {(['executive', 'standard', 'deep_kernel'] as const).map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setConfig({ ...config, detailLevel: lvl })}
                  className={`py-1.5 px-2 rounded text-[10px] font-mono font-bold uppercase transition-all ${
                    config.detailLevel === lvl
                      ? 'bg-blue-600 text-white shadow-[0_0_8px_rgba(37,99,235,0.4)]'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {lvl.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Notes */}
          <div className="space-y-1">
            <label className="text-[10px] font-mono text-slate-400 uppercase font-bold">Hardware Notes / Context</label>
            <input
              type="text"
              value={config.customNotes}
              onChange={(e) => setConfig({ ...config, customNotes: e.target.value })}
              placeholder="e.g. 14900HX, RTX 4090, 6000MT/s DDR5"
              className="w-full bg-slate-950 border border-slate-700 rounded p-1.5 text-xs text-white font-mono focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Section Toggles */}
        <div className="pt-2 border-t border-slate-800">
          <div className="text-[10px] font-mono text-slate-400 uppercase font-bold mb-1.5">Include Modules in Report:</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { key: 'includeTelemetryScorecard', label: 'Scorecard' },
              { key: 'includeBottleneckBreakdown', label: 'Bottleneck Matrix' },
              { key: 'includeLaptopFirmwareStatus', label: 'OEM Bypass Matrix' },
              { key: 'includeKernelSwitchboardStatus', label: 'Kernel Switches' },
              { key: 'includeBenchmarkProjections', label: 'Projections' },
              { key: 'includeAutomatedPowershellScript', label: 'PowerShell Script' },
            ].map(({ key, label }) => {
              const checked = config[key as keyof CustomReportConfig] as boolean;
              return (
                <label
                  key={key}
                  className={`flex items-center gap-1.5 p-1.5 rounded border text-[10px] font-mono cursor-pointer transition-all ${
                    checked
                      ? 'bg-blue-950/40 border-blue-600/80 text-blue-300'
                      : 'bg-slate-950/60 border-slate-800 text-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setConfig({ ...config, [key]: e.target.checked })}
                    className="accent-blue-500 w-3 h-3 rounded"
                  />
                  <span>{label}</span>
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Generated Report Presentation */}
      {isGenerating ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-10 text-center flex flex-col items-center justify-center space-y-3">
          <div className="w-10 h-10 rounded-full border-3 border-emerald-500 border-t-transparent animate-spin" />
          <h3 className="text-sm font-bold text-slate-100 uppercase font-mono tracking-wider">
            Compiling Tailored Hardware & Kernel Audit...
          </h3>
          <p className="text-xs text-slate-400 font-mono max-w-md">
            Analyzing telemetry, evaluating thread priorities, projecting before/after benchmark deltas, and assembling PowerShell and Registry scripts.
          </p>
        </div>
      ) : !generatedReport ? (
        <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-xl p-8 text-center flex flex-col items-center justify-center space-y-2">
          <FileText className="w-8 h-8 text-slate-600" />
          <h3 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider">
            No Report Generated Yet
          </h3>
          <p className="text-[11px] text-slate-500 max-w-sm font-mono">
            Configure your target workload and click "Build Custom Report" to generate an executive diagnostic scorecard and automated tuning scripts.
          </p>
          <button
            onClick={handleGenerateReport}
            className="mt-2 px-4 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-[0_0_10px_rgba(16,185,129,0.4)] transition-all active:scale-95"
          >
            Generate Now
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Action Toolbar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              {[
                { id: 'visual', label: '📊 Interactive Visual Report' },
                { id: 'markdown', label: '📄 Markdown Export' },
                { id: 'powershell', label: '💻 PowerShell (.ps1)' },
                { id: 'registry', label: '🛠️ Registry (.reg)' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    activeTab === tab.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => downloadFile(generatedReport.markdownExportText, `${generatedReport.reportId}-Report.md`, 'text/markdown')}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-all shadow"
                title="Download Markdown Report"
              >
                <Download className="w-3 h-3 text-blue-400" />
                <span>.MD</span>
              </button>

              <button
                onClick={() => downloadFile(generatedReport.completePowerShellScript, `${generatedReport.reportId}-Fix.ps1`, 'text/plain')}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-all shadow"
                title="Download PowerShell Script"
              >
                <Download className="w-3 h-3 text-emerald-400" />
                <span>.PS1</span>
              </button>

              <button
                onClick={() => downloadFile(generatedReport.completeRegistryScript, `${generatedReport.reportId}-Tweaks.reg`, 'text/plain')}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono transition-all shadow"
                title="Download Registry File"
              >
                <Download className="w-3 h-3 text-purple-400" />
                <span>.REG</span>
              </button>
            </div>
          </div>

          {/* VIEW: VISUAL INTERACTIVE REPORT */}
          {activeTab === 'visual' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 shadow-xl space-y-4">
              {/* Report Header Metadata */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-3 border-b border-slate-800 gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                      {generatedReport.reportId}
                    </span>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">
                      {generatedReport.targetWorkload}
                    </h3>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Generated: {generatedReport.generatedAt} &bull; Target: {selectedLaptop.name}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-slate-950 border border-emerald-500/50 rounded-lg px-3 py-1.5 text-center">
                    <div className="text-[9px] font-mono uppercase font-bold text-slate-400">System Grade</div>
                    <div className="text-xl font-black text-emerald-400 font-mono">
                      {generatedReport.systemScore.overallGrade}
                    </div>
                  </div>
                </div>
              </div>

              {/* Executive Summary */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1 flex items-center gap-1">
                  <Award className="w-3 h-3 text-emerald-400" />
                  <span>Executive Assessment</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {generatedReport.summary}
                </p>
              </div>

              {/* System Scorecard Meters */}
              {config.includeTelemetryScorecard && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <Activity className="w-3 h-3 text-blue-400" />
                    <span>Subsystem Performance Scorecard</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {[
                      { label: 'CPU & Power', score: generatedReport.systemScore.cpuHealth, color: 'text-blue-400', bar: 'bg-blue-500' },
                      { label: 'GPU & vBIOS', score: generatedReport.systemScore.gpuHealth, color: 'text-emerald-400', bar: 'bg-emerald-500' },
                      { label: 'DPC Latency', score: generatedReport.systemScore.latencyScore, color: 'text-amber-400', bar: 'bg-amber-500' },
                      { label: 'Thermals', score: generatedReport.systemScore.thermalScore, color: 'text-rose-400', bar: 'bg-rose-500' },
                      { label: 'Memory / PMIC', score: generatedReport.systemScore.memoryScore, color: 'text-purple-400', bar: 'bg-purple-500' }
                    ].map((item, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800 rounded p-2 text-center space-y-1">
                        <div className="text-[9px] font-mono text-slate-400 uppercase">{item.label}</div>
                        <div className={`text-base font-black font-mono ${item.color}`}>{item.score}/100</div>
                        <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                          <div className={`h-full ${item.bar}`} style={{ width: `${item.score}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Bottleneck Matrix */}
              {config.includeBottleneckBreakdown && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3 text-amber-400" />
                    <span>Diagnosed Bottlenecks & Hardware Friction</span>
                  </div>

                  <div className="space-y-2">
                    {generatedReport.bottleneckMatrix.map((item, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 flex flex-col md:flex-row items-start md:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-200">{item.subsystem}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold ${
                              item.status === 'CRITICAL' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                              item.status === 'WARNING' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                              'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            }`}>
                              {item.status}
                            </span>
                            <span className="text-[10px] font-mono text-blue-400">{item.observedMetric}</span>
                          </div>
                          <p className="text-[11px] text-slate-400 font-mono">{item.rootCause}</p>
                        </div>
                        <div className="text-[10px] font-mono text-slate-300 bg-slate-900 px-2 py-1 rounded border border-slate-800 shrink-0">
                          {item.impact}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Projected Benchmark Improvements */}
              {config.includeBenchmarkProjections && (
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    <span>Projected Performance Gains (Before vs. After Optimization)</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {generatedReport.benchmarkProjections.map((proj, idx) => (
                      <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1">
                        <div className="text-[10px] font-mono text-slate-400 uppercase">{proj.metricName}</div>
                        <div className="flex items-baseline justify-between">
                          <div className="text-xs font-mono text-slate-500 line-through">{proj.currentValue}</div>
                          <ChevronRight className="w-3 h-3 text-slate-600" />
                          <div className="text-sm font-mono font-bold text-white">{proj.projectedValue}</div>
                        </div>
                        <div className="text-[10px] font-mono font-bold text-emerald-400 text-right">
                          {proj.improvement}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Roadmap */}
              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-blue-400" />
                  <span>Actionable Execution Roadmap</span>
                </div>

                <div className="space-y-2">
                  {generatedReport.tailoredRecommendations.map((rec, idx) => (
                    <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded bg-blue-950 text-blue-300 text-[9px] font-mono font-bold border border-blue-800">
                            {rec.category}
                          </span>
                          <h4 className="text-xs font-bold text-white">{rec.step}</h4>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400">
                          {rec.expectedGain}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                        {rec.action}
                      </p>

                      {rec.powershellCmd && (
                        <div className="bg-black/80 rounded p-2 text-[10px] font-mono text-emerald-300 border border-slate-800 flex items-center justify-between gap-2 overflow-x-auto">
                          <code>{rec.powershellCmd}</code>
                          <button
                            onClick={() => copyToClipboard(rec.powershellCmd!, 'ps1')}
                            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 shrink-0"
                            title="Copy Command"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VIEW: MARKDOWN EXPORT */}
          {activeTab === 'markdown' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-slate-300">Formatted Markdown Report</span>
                <button
                  onClick={() => copyToClipboard(generatedReport.markdownExportText, 'md')}
                  className="flex items-center gap-1 px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition-all shadow"
                >
                  {copiedType === 'md' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedType === 'md' ? 'Copied!' : 'Copy Markdown'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={generatedReport.markdownExportText}
                rows={18}
                className="w-full bg-slate-950 text-slate-300 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none resize-y"
              />
            </div>
          )}

          {/* VIEW: POWERSHELL SCRIPT */}
          {activeTab === 'powershell' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-emerald-400">Standalone Automated Fix Script</span>
                  <span className="text-[10px] text-slate-500 font-mono">Run in Administrator PowerShell</span>
                </div>
                <div className="flex items-center gap-2">
                  {onApplyPowerShell && (
                    <button
                      onClick={() => onApplyPowerShell(generatedReport.completePowerShellScript)}
                      className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold transition-all shadow"
                    >
                      Execute Script Now
                    </button>
                  )}
                  <button
                    onClick={() => copyToClipboard(generatedReport.completePowerShellScript, 'ps1')}
                    className="flex items-center gap-1 px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white text-xs font-mono font-bold transition-all shadow"
                  >
                    {copiedType === 'ps1' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedType === 'ps1' ? 'Copied!' : 'Copy .PS1'}</span>
                  </button>
                </div>
              </div>
              <textarea
                readOnly
                value={generatedReport.completePowerShellScript}
                rows={18}
                className="w-full bg-black text-emerald-300 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none resize-y"
              />
            </div>
          )}

          {/* VIEW: REGISTRY FILE */}
          {activeTab === 'registry' && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-xl space-y-2">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-xs font-mono font-bold text-purple-400">Windows Registry Fixes (.reg)</span>
                <button
                  onClick={() => copyToClipboard(generatedReport.completeRegistryScript, 'reg')}
                  className="flex items-center gap-1 px-3 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white text-xs font-mono font-bold transition-all shadow"
                >
                  {copiedType === 'reg' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedType === 'reg' ? 'Copied!' : 'Copy .REG'}</span>
                </button>
              </div>
              <textarea
                readOnly
                value={generatedReport.completeRegistryScript}
                rows={18}
                className="w-full bg-black text-purple-300 font-mono text-xs p-3 rounded-lg border border-slate-800 focus:outline-none resize-y"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
