import React, { useState } from 'react';
import { 
  Sliders, 
  Download, 
  Copy, 
  Check, 
  Terminal, 
  ShieldCheck, 
  X,
  Zap,
  RotateCcw,
  CheckCircle2,
  Undo2,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Power
} from 'lucide-react';
import { OptimizationItem } from '../types';

interface OptimizationSuiteProps {
  rules: OptimizationItem[];
  onToggleRule: (ruleId: string) => void;
  onRevertAll?: () => void;
  onEnableAll?: () => void;
  onClose?: () => void;
}

export const OptimizationSuite: React.FC<OptimizationSuiteProps> = ({
  rules,
  onToggleRule,
  onRevertAll,
  onEnableAll,
  onClose,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [scriptType, setScriptType] = useState<'powershell' | 'registry' | 'rollback'>('powershell');
  const [isApplyingAll, setIsApplyingAll] = useState(false);
  const [isRevertingAll, setIsRevertingAll] = useState(false);
  const [appliedNotification, setAppliedNotification] = useState<string | null>(null);

  const categories = ['All', 'GPU', 'CPU', 'Latency', 'Memory', 'System', 'Creative'];

  const filteredRules = rules.filter(r => selectedCategory === 'All' || r.category === selectedCategory);
  const enabledRules = rules.filter(r => r.enabled);
  const disabledRules = rules.filter(r => !r.enabled);

  // Generate full executable scripts
  const generatePowerShellScript = () => {
    const header = `# =======================================================
# WinOptima AI - Windows Kernel & Performance Tuning Script
# Generated: ${new Date().toISOString()}
# Target: High-Performance Gaming & Creative Workflows
# RUN THIS SCRIPT AS ADMINISTRATOR IN POWERSHELL
# =======================================================

Write-Host ">>> Starting WinOptima System Optimization..." -ForegroundColor Cyan
`;

    const body = enabledRules.map(r => `
# [${r.category}] ${r.title}
Write-Host "Applying: ${r.title}..." -ForegroundColor Yellow
${r.powershell}
`).join('\n');

    const footer = `
Write-Host ">>> All ${enabledRules.length} WinOptima tweaks applied successfully!" -ForegroundColor Green
Write-Host "Please restart your PC for kernel/driver changes to take full effect." -ForegroundColor Cyan
`;
    return header + body + footer;
  };

  const generateRegistryScript = () => {
    const regSnippets = enabledRules.filter(r => r.registryScript).map(r => r.registryScript?.replace('Windows Registry Editor Version 5.00', '').trim()).join('\n\n');
    return `Windows Registry Editor Version 5.00\n\n; WinOptima AI Registry Optimizations\n; Total Active Tweaks: ${enabledRules.length}\n\n${regSnippets}`;
  };

  const generateRollbackScript = () => {
    const body = rules.filter(r => r.rollbackPowershell).map(r => `
# Revert: ${r.title}
Write-Host "Reverting: ${r.title}..." -ForegroundColor Yellow
${r.rollbackPowershell}
`).join('\n');

    return `# =======================================================
# WinOptima AI - Safe Rollback Script
# Reverts system settings back to standard Windows defaults
# =======================================================

Write-Host ">>> Reverting WinOptima Tweaks..." -ForegroundColor Cyan
${body}
Write-Host ">>> All system settings successfully reverted to standard defaults." -ForegroundColor Green
`;
  };

  const handleCopy = (content: string, type: string) => {
    navigator.clipboard.writeText(content);
    setCopiedType(type);
    setTimeout(() => setCopiedType(null), 2000);
  };

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSwitchClick = (rule: OptimizationItem, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onToggleRule(rule.id);
    const willBeEnabled = !rule.enabled;
    if (willBeEnabled) {
      setAppliedNotification(`⚡ Switched ON: Applied "${rule.title}"`);
    } else {
      setAppliedNotification(`↩ Switched OFF: Reverted "${rule.title}" to Windows default`);
    }
    setTimeout(() => setAppliedNotification(null), 3000);
  };

  const handleApplyAllToSystem = async () => {
    setIsApplyingAll(true);
    try {
      await fetch('/api/hardware/apply-master-bypass', { method: 'POST' });
      if (onEnableAll) onEnableAll();
      setAppliedNotification(`⚡ Switched ON & Applied all ${rules.length} kernel & hardware optimizations!`);
      setTimeout(() => setAppliedNotification(null), 3500);
    } catch (e) {
      console.error('Failed to apply optimization suite:', e);
    } finally {
      setIsApplyingAll(false);
    }
  };

  const handleUndoAllChanges = () => {
    setIsRevertingAll(true);
    if (onRevertAll) {
      onRevertAll();
    }
    setAppliedNotification('↩ All tweaks undone: Reverted all settings back to standard Windows defaults.');
    setTimeout(() => {
      setIsRevertingAll(false);
      setAppliedNotification(null);
    }, 3500);
  };

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-lg p-4 shadow-2xl space-y-4 font-sans text-xs">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-md bg-blue-950/80 border border-blue-800 text-blue-400">
            <Sliders className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                Kernel & Hardware Optimization Switchboard
              </span>
              <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                enabledRules.length > 0
                  ? 'bg-blue-950 text-blue-400 border-blue-800'
                  : 'bg-slate-950 text-slate-500 border-slate-800'
              }`}>
                {enabledRules.length}/{rules.length} SWITCHED ON
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              Toggle switches to instantly apply optimizations or undo back to stock defaults
            </div>
          </div>
        </div>

        {/* Master Control Buttons (Apply All / Undo All) */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Master Apply All */}
          <button
            onClick={handleApplyAllToSystem}
            disabled={isApplyingAll}
            className="px-3 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-[10px] uppercase tracking-wider rounded flex items-center gap-1.5 shadow-[0_0_10px_rgba(37,99,235,0.4)] transition-all active:scale-95 cursor-pointer"
            title="Switch ON all optimizations and apply to system"
          >
            <Zap className="w-3.5 h-3.5 fill-white" />
            {isApplyingAll ? 'Applying All...' : '⚡ Switch ON All (Apply)'}
          </button>

          {/* Master Undo / Revert All */}
          <button
            onClick={handleUndoAllChanges}
            disabled={isRevertingAll || enabledRules.length === 0}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 hover:text-white font-bold text-[10px] uppercase tracking-wider rounded flex items-center gap-1.5 border border-slate-700 shadow-sm transition-all active:scale-95 cursor-pointer"
            title="Switch OFF all optimizations and undo changes back to Windows defaults"
          >
            <Undo2 className="w-3.5 h-3.5 text-amber-400" />
            {isRevertingAll ? 'Reverting All...' : '↩ Switch OFF All (Undo)'}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Live Toast Notice for Toggle / Undo Actions */}
      {appliedNotification && (
        <div className="p-2.5 rounded bg-slate-950 border border-blue-500/80 text-slate-200 font-mono text-[11px] flex items-center justify-between shadow-lg animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{appliedNotification}</span>
          </div>
          <button
            onClick={() => setAppliedNotification(null)}
            className="text-slate-400 hover:text-white text-[10px] px-1 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Category Tabs & Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5 font-mono">
        <div className="flex flex-wrap items-center gap-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-[0_0_8px_rgba(37,99,235,0.4)]'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
          <span>Switched Status:</span>
          <span className="text-emerald-400 font-bold">{enabledRules.length} Applied</span>
          <span>•</span>
          <span className="text-slate-500">{disabledRules.length} Stock/Undone</span>
        </div>
      </div>

      {/* Toggles Switchboard Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-96 overflow-y-auto pr-1">
        {filteredRules.map(rule => {
          const isSwitchedOn = rule.enabled;

          return (
            <div
              key={rule.id}
              onClick={(e) => handleSwitchClick(rule, e)}
              className={`rounded-lg p-3 border transition-all cursor-pointer flex flex-col justify-between select-none relative overflow-hidden group ${
                isSwitchedOn
                  ? 'bg-slate-950/90 border-blue-500/80 shadow-[0_0_12px_rgba(37,99,235,0.15)] ring-1 ring-blue-500/30'
                  : 'bg-slate-950/40 border-slate-800/90 hover:border-slate-700 opacity-75 hover:opacity-100'
              }`}
            >
              {/* Subtle top indicator bar */}
              <div className={`absolute top-0 left-0 right-0 h-0.5 transition-all ${
                isSwitchedOn ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-transparent'
              }`} />

              <div>
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <div className="flex items-center gap-2">
                    {/* Tactile Hardware Toggle Switch */}
                    <div 
                      onClick={(e) => handleSwitchClick(rule, e)}
                      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        isSwitchedOn ? 'bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.6)]' : 'bg-slate-800'
                      }`}
                      role="switch"
                      aria-checked={isSwitchedOn}
                    >
                      <span
                        aria-hidden="true"
                        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                          isSwitchedOn ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-100 group-hover:text-blue-300 transition-colors">
                        {rule.title}
                      </h4>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-1">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono font-bold uppercase shrink-0 transition-all ${
                      isSwitchedOn
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/80 shadow-[0_0_6px_rgba(16,185,129,0.3)]'
                        : 'bg-slate-900 text-slate-500 border border-slate-800'
                    }`}>
                      {isSwitchedOn ? '● APPLIED' : '○ UNDONE'}
                    </span>

                    <span className={`px-1 py-0.2 rounded text-[8px] font-mono font-bold uppercase shrink-0 ${
                      rule.risk === 'Requires Reboot' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                      rule.risk === 'Low' ? 'bg-blue-950 text-blue-300 border border-blue-800' :
                      'bg-slate-900 text-slate-400 border border-slate-800'
                    }`}>
                      {rule.risk}
                    </span>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 ml-11 leading-relaxed font-sans">
                  {rule.description}
                </p>
              </div>

              {/* Footer details */}
              <div className="flex items-center justify-between text-[10px] text-slate-500 mt-2.5 pt-2 border-t border-slate-800/80 ml-11 font-mono">
                <span className={`font-semibold ${isSwitchedOn ? 'text-blue-400' : 'text-slate-500'}`}>
                  IMPACT: {rule.impact}
                </span>

                <div className="flex items-center gap-2">
                  <span className="text-slate-500">{rule.category}</span>
                  <span className="text-slate-600">|</span>
                  <span className={`text-[9px] font-bold uppercase tracking-wider ${
                    isSwitchedOn ? 'text-emerald-400 hover:text-emerald-300' : 'text-slate-500 hover:text-slate-300'
                  }`}>
                    {isSwitchedOn ? 'Click to Undo' : 'Click to Apply'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Script Generator & Export Panel */}
      <div className="bg-slate-950 border border-slate-800 rounded p-3 space-y-2.5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-blue-400" />
            <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider font-mono">
              Live Script Generator (Reflects Active Switch States)
            </span>
          </div>

          <div className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded p-0.5 font-mono">
            <button
              onClick={() => setScriptType('powershell')}
              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                scriptType === 'powershell' ? 'bg-blue-600 text-white shadow-[0_0_6px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Apply Script (.ps1)
            </button>
            <button
              onClick={() => setScriptType('registry')}
              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                scriptType === 'registry' ? 'bg-blue-600 text-white shadow-[0_0_6px_rgba(37,99,235,0.4)]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Registry (.reg)
            </button>
            <button
              onClick={() => setScriptType('rollback')}
              className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider transition-all cursor-pointer ${
                scriptType === 'rollback' ? 'bg-rose-600 text-white shadow-[0_0_6px_rgba(225,29,72,0.4)]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Undo/Rollback Script (.ps1)
            </button>
          </div>
        </div>

        {/* Script Code Viewer */}
        <div className="relative">
          <pre className="bg-slate-900 border border-slate-800 rounded p-2.5 font-mono text-[10px] text-blue-300 max-h-36 overflow-y-auto overflow-x-auto">
            {scriptType === 'powershell' && generatePowerShellScript()}
            {scriptType === 'registry' && generateRegistryScript()}
            {scriptType === 'rollback' && generateRollbackScript()}
          </pre>

          {/* Quick Action Overlay */}
          <div className="absolute top-2 right-2 flex items-center gap-1">
            <button
              onClick={() => {
                const text = scriptType === 'powershell' ? generatePowerShellScript() :
                             scriptType === 'registry' ? generateRegistryScript() : generateRollbackScript();
                handleCopy(text, scriptType);
              }}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-mono flex items-center gap-1 border border-slate-700 shadow-md transition-all active:scale-95 cursor-pointer"
            >
              {copiedType === scriptType ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
              <span>{copiedType === scriptType ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={() => {
                if (scriptType === 'powershell') handleDownload(generatePowerShellScript(), 'WinOptima_Tune.ps1');
                else if (scriptType === 'registry') handleDownload(generateRegistryScript(), 'WinOptima_Tweaks.reg');
                else handleDownload(generateRollbackScript(), 'WinOptima_Rollback.ps1');
              }}
              className="px-2 py-0.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-mono uppercase font-bold tracking-wider flex items-center gap-1 shadow-[0_0_8px_rgba(37,99,235,0.4)] transition-all active:scale-95 cursor-pointer"
            >
              <Download className="w-2.5 h-2.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 pt-0.5 font-mono">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Every switch change is recorded and can be undone cleanly with the Rollback script or by switching OFF in the UI.</span>
        </div>

      </div>

    </div>
  );
};
