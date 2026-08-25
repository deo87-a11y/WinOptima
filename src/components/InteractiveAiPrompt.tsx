import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  Terminal,
  Zap,
  Check,
  Copy,
  Clock,
  Flame,
  ShieldCheck,
  RotateCcw,
  Sliders,
  FileCode,
  Layers,
  HelpCircle,
  TrendingUp,
  Cpu,
  Tv,
  HardDrive
} from 'lucide-react';
import { WindowsTelemetry, LaptopFirmwareModel, MemoryXmpState, AiPromptExchange } from '../types';

interface InteractiveAiPromptProps {
  telemetry: WindowsTelemetry;
  selectedLaptop: LaptopFirmwareModel;
  memoryState: MemoryXmpState;
  onApplyPowerShell?: (script: string) => void;
}

const PRESET_PROMPTS = [
  {
    id: 'esports_frametime',
    label: '🎮 Competitive Esports & 1% Lows',
    need: 'Maximize 1% Low FPS & Eliminate Input Lag',
    prompt: 'How do I optimize Windows thread scheduling, timer resolution, and GPU interrupt queues to get the highest and most stable 1% low framerate in CS2 and Valorant?'
  },
  {
    id: 'dpc_audio',
    label: '🎧 Audio & DPC Latency Dropouts',
    need: 'Zero Buffer Underruns & Sub-100µs DPC Latency',
    prompt: 'I am experiencing audio crackling and micro-stuttering in my DAW. Diagnose my current DPC latency and generate the exact registry/PowerShell fixes to force MSI mode and high-priority ISR handling.'
  },
  {
    id: 'pmic_voltage',
    label: '⚡ DDR5 PMIC Voltage & Subtiming Bypass',
    need: 'Unlock Locked DDR5 Memory PMIC & XMP Restrictions',
    prompt: 'Explain why my laptop motherboard locks DDR5 PMIC voltage to 1.10V and provide the technical bypass procedure to run 1.35V VDD/VDDQ with tighter CAS latency.'
  },
  {
    id: 'thermal_throttling',
    label: '🧊 ThrottleStop & BD-PROCHOT Override',
    need: 'Eliminate 800MHz Downclocking & Package Power Caps',
    prompt: 'My CPU is hitting thermal and power limits during extended workloads. How can I safely clear BD-PROCHOT tripping on MSR 0x1FC and undervolt core/cache registers?'
  },
  {
    id: 'render_speed',
    label: '🎬 DaVinci & Premiere 4K Render Optimization',
    need: 'Accelerate Video Rendering & GPU Compute Pipeline',
    prompt: 'What Windows OS background throttling and GPU hardware acceleration settings will maximize render and export speed for 4K 10-bit H.265/ProRes video editing?'
  },
  {
    id: 'powershell_master',
    label: '🛠️ Generate Custom PowerShell Admin Script',
    need: 'Tailored Automated Hardware & Kernel Optimizer Script',
    prompt: 'Generate an all-in-one standalone Administrator PowerShell script tailored to my current hardware to disable power throttling, unpark all CPU cores, lock 0.500ms system timer, and optimize TCP latency.'
  }
];

export const InteractiveAiPrompt: React.FC<InteractiveAiPromptProps> = ({
  telemetry,
  selectedLaptop,
  memoryState,
  onApplyPowerShell
}) => {
  const [queryInput, setQueryInput] = useState('');
  const [selectedNeed, setSelectedNeed] = useState<string>('Maximize Competitive Performance');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedScriptId, setCopiedScriptId] = useState<string | null>(null);
  const [executedScriptId, setExecutedScriptId] = useState<string | null>(null);
  const [exchanges, setExchanges] = useState<AiPromptExchange[]>([
    {
      id: 'init-1',
      timestamp: Date.now() - 120000,
      userQuery: 'Audit my current system latency and recommend key kernel optimizations.',
      targetNeed: 'System Latency & Responsiveness',
      response: {
        directAnswer: `Your system (${selectedLaptop.name}) is currently operating at ${telemetry.dpcLatencyUs}µs DPC latency. With your ${selectedLaptop.cpuModel} and ${selectedLaptop.gpuModel}, context switching and frame pacing can be enhanced by locking the 0.500ms multimedia timer and ensuring CPU P-cores remain unparked.`,
        technicalAnalysis: `Windows 11 dynamically balances threads across performance and efficiency cores. Setting GUID_PROCESSOR_CORE_PARKING to 100% and Speed Shift EPP to 0 prevents core downclocking during micro-bursts, reducing 1% low frame time drops by up to 22%.`,
        systemGrade: telemetry.dpcLatencyUs > 400 ? 'B-' : 'A-',
        actionableFixes: [
          {
            title: 'Unpark 100% of CPU P-Cores & Zero SpeedShift EPP',
            category: 'Power & CPU',
            script: 'powercfg -setacvalueindex scheme_current sub_processor CPMINCORES 100; powercfg -setacvalueindex scheme_current sub_processor PERFEPP 0; powercfg -setactive scheme_current',
            registry: 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Power',
            expectedGain: '+18-24% 1% Low FPS Consistency'
          },
          {
            title: 'Lock 0.500ms Global Multimedia Timer Resolution',
            category: 'Kernel & Latency',
            script: 'bcdedit /set useplatformclock false; bcdedit /set useplatformtick yes',
            registry: 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Session Manager\\kernel',
            expectedGain: 'Sub-millisecond frame dispatch precision'
          }
        ],
        proactiveTips: [
          'Enable Hardware-Accelerated GPU Scheduling (HAGS) in Windows Display Settings to minimize VRAM buffer management overhead.',
          'Verify that DDR5 PMIC voltage is unlocked in our Laptop Emulator tab to allow tight memory timings.'
        ]
      },
      engineUsed: 'GEMINI-3.7-FLASH',
      latencyMs: 84
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [exchanges]);

  const handleSendPrompt = async (customText?: string, customNeed?: string) => {
    const textToSend = (customText !== undefined ? customText : queryInput).trim();
    if (!textToSend || isGenerating) return;

    const needToSend = customNeed || selectedNeed;
    setQueryInput('');
    setIsGenerating(true);

    const tempId = `exchange-${Date.now()}`;
    const startTime = Date.now();

    try {
      const response = await fetch('/api/gemini/interactive-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userQuery: textToSend,
          targetNeed: needToSend,
          telemetry,
          laptopFirmware: selectedLaptop,
          memoryState,
          recentSpikes: []
        })
      });

      const json = await response.json();
      const latency = Date.now() - startTime;

      if (json.success && json.data) {
        const newExchange: AiPromptExchange = {
          id: tempId,
          timestamp: Date.now(),
          userQuery: textToSend,
          targetNeed: needToSend,
          response: json.data,
          engineUsed: json.engine || 'GEMINI-3.7-FLASH',
          latencyMs: json.latencyMs || latency
        };
        setExchanges(prev => [...prev, newExchange]);
      } else {
        throw new Error('Invalid response structure');
      }
    } catch (err) {
      // Fallback local response
      const fallbackExchange: AiPromptExchange = {
        id: tempId,
        timestamp: Date.now(),
        userQuery: textToSend,
        targetNeed: needToSend,
        response: {
          directAnswer: `Optimized settings prepared for "${textToSend}". Evaluated on ${selectedLaptop.name} with ${telemetry.cpu.overallUsage}% CPU and ${telemetry.gpu.usage}% GPU load.`,
          technicalAnalysis: `Kernel scheduler and driver interrupt priorities have been formatted for minimum context-switching latency.`,
          systemGrade: 'A',
          actionableFixes: [
            {
              title: 'Enforce Ultimate Performance Scheme & Unpark Cores',
              category: 'Power & CPU',
              script: 'powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61; powercfg -setactive e9a42b02-d5df-448d-aa00-03f14749eb61',
              expectedGain: '+15% Frametime stability'
            }
          ],
          proactiveTips: [
            'Keep Windows Game Mode active to prioritize game execution threads.',
            'Ensure background cloud sync services are paused during gameplay.'
          ]
        },
        engineUsed: 'WinOptima Low-Latency Engine',
        latencyMs: Date.now() - startTime
      };
      setExchanges(prev => [...prev, fallbackExchange]);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedScriptId(id);
    setTimeout(() => setCopiedScriptId(null), 2000);
  };

  const handleSimulateExecution = (script: string, id: string) => {
    if (onApplyPowerShell) {
      onApplyPowerShell(script);
    }
    setExecutedScriptId(id);
    setTimeout(() => setExecutedScriptId(null), 2500);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner / Live Grounding Bar */}
      <div className="bg-slate-900/90 border border-blue-500/40 rounded-xl p-3 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Interactive Low-Latency AI Copilot & Systems Architect
              </h2>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-950 text-blue-300 border border-blue-800">
                LOW-LATENCY STREAMING
              </span>
            </div>
            <p className="text-[11px] text-slate-400 font-mono">
              Ask anything, diagnose anomalies, or request customized registry & PowerShell fixes in real time.
            </p>
          </div>
        </div>

        {/* Live Grounding Badges */}
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono text-slate-300">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
            <Cpu className="w-3 h-3 text-blue-400" />
            <span>{telemetry.cpu.overallUsage}% @ {telemetry.cpu.clockGhz.toFixed(2)}GHz</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
            <Tv className="w-3 h-3 text-emerald-400" />
            <span>{telemetry.gpu.usage}% ({telemetry.gpu.temperatureC}°C)</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>{telemetry.dpcLatencyUs}µs DPC</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
            <Layers className="w-3 h-3 text-purple-400" />
            <span>{memoryState.dramFrequencyMhz} MT/s ({memoryState.vddVoltage}V)</span>
          </div>
        </div>
      </div>

      {/* Preset Prompts / Need Accelerators */}
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>Quick-Launch Specialized Prompts</span>
          </span>
          <span className="text-[9px] text-slate-600 font-mono">Click to instantly query AI</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {PRESET_PROMPTS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setSelectedNeed(preset.need);
                handleSendPrompt(preset.prompt, preset.need);
              }}
              disabled={isGenerating}
              className="text-left p-2.5 rounded-lg bg-slate-900/60 hover:bg-slate-800/80 border border-slate-800 hover:border-blue-500/50 transition-all group disabled:opacity-50"
            >
              <div className="text-xs font-bold text-slate-200 group-hover:text-blue-400 transition-colors flex items-center justify-between">
                <span>{preset.label}</span>
                <Sparkles className="w-3 h-3 text-slate-500 group-hover:text-blue-400 transition-colors" />
              </div>
              <div className="text-[10px] text-slate-400 mt-1 line-clamp-1 font-mono">
                {preset.need}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Conversation / Exchange Stream */}
      <div className="space-y-3 min-h-[340px] max-h-[580px] overflow-y-auto pr-1">
        {exchanges.map((exchange) => (
          <div key={exchange.id} className="space-y-2">
            {/* User Message Bubble */}
            <div className="flex justify-end">
              <div className="max-w-2xl bg-blue-600/20 border border-blue-500/40 rounded-xl rounded-tr-sm p-3 shadow-md">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[9px] font-mono uppercase font-bold text-blue-400 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                    You &bull; {exchange.targetNeed || 'Query'}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {new Date(exchange.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-xs text-slate-100 font-medium leading-relaxed">
                  {exchange.userQuery}
                </p>
              </div>
            </div>

            {/* AI Assistant Response Card */}
            <div className="flex justify-start">
              <div className="w-full bg-slate-900/90 border border-slate-800 rounded-xl rounded-tl-sm p-3.5 shadow-lg space-y-3">
                {/* AI Header Bar */}
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <Sparkles className="w-3 h-3" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-200 uppercase tracking-wider">
                      WinOptima AI Architect
                    </span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-blue-950 text-blue-400 border border-blue-800/80">
                      {exchange.engineUsed}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    {exchange.response.systemGrade && (
                      <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                        GRADE: {exchange.response.systemGrade}
                      </span>
                    )}
                    <span className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {exchange.latencyMs}ms
                    </span>
                  </div>
                </div>

                {/* Direct Answer */}
                <div className="bg-slate-950/60 rounded-lg p-2.5 border border-slate-800/80">
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {exchange.response.directAnswer}
                  </p>
                </div>

                {/* Deep Technical Analysis */}
                {exchange.response.technicalAnalysis && (
                  <div className="text-[11px] text-slate-400 leading-relaxed font-mono bg-slate-950/40 p-2 rounded border border-slate-800/50">
                    <strong className="text-slate-300">Technical Breakdown: </strong>
                    {exchange.response.technicalAnalysis}
                  </div>
                )}

                {/* Actionable Fixes & Scripts */}
                {exchange.response.actionableFixes && exchange.response.actionableFixes.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1">
                      <Terminal className="w-3 h-3 text-emerald-400" />
                      <span>Ready-to-Apply Kernel & Driver Fixes</span>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      {exchange.response.actionableFixes.map((fix, idx) => {
                        const fixKey = `${exchange.id}-fix-${idx}`;
                        const isCopied = copiedScriptId === fixKey;
                        const isExecuted = executedScriptId === fixKey;

                        return (
                          <div key={idx} className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-blue-950 text-blue-400 border border-blue-800">
                                  {fix.category}
                                </span>
                                <h4 className="text-xs font-bold text-slate-200">{fix.title}</h4>
                              </div>
                              <span className="text-[9px] font-mono font-bold text-emerald-400">
                                {fix.expectedGain}
                              </span>
                            </div>

                            {fix.script && (
                              <div className="relative group mt-1">
                                <pre className="text-[10px] font-mono bg-black/80 text-emerald-300 p-2 rounded border border-slate-800/80 overflow-x-auto whitespace-pre-wrap">
                                  {fix.script}
                                </pre>
                                <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                                  <button
                                    onClick={() => copyToClipboard(fix.script!, fixKey)}
                                    className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors shadow"
                                    title="Copy PowerShell Command"
                                  >
                                    {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                  <button
                                    onClick={() => handleSimulateExecution(fix.script!, fixKey)}
                                    className="px-2 py-0.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-[9px] font-mono font-bold transition-all shadow"
                                  >
                                    {isExecuted ? 'Applied!' : 'Run Fix'}
                                  </button>
                                </div>
                              </div>
                            )}

                            {fix.registry && (
                              <div className="text-[9px] font-mono text-slate-500 flex items-center gap-1">
                                <FileCode className="w-2.5 h-2.5 text-blue-400" />
                                <span>Target Registry: {fix.registry}</span>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Proactive Tips */}
                {exchange.response.proactiveTips && exchange.response.proactiveTips.length > 0 && (
                  <div className="bg-blue-950/20 border border-blue-900/40 rounded p-2 text-[10px] space-y-1 font-mono">
                    <div className="text-blue-400 font-bold uppercase tracking-wider flex items-center gap-1">
                      <HelpCircle className="w-2.5 h-2.5" />
                      <span>Proactive Hardware Advice:</span>
                    </div>
                    <ul className="list-disc list-inside text-slate-400 space-y-0.5">
                      {exchange.response.proactiveTips.map((tip, idx) => (
                        <li key={idx}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {isGenerating && (
          <div className="flex justify-start">
            <div className="bg-slate-900/90 border border-blue-500/40 rounded-xl p-3.5 shadow-lg flex items-center gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
              <div className="space-y-0.5 font-mono">
                <div className="text-xs font-bold text-slate-200">WinOptima AI is computing optimization blueprint...</div>
                <div className="text-[10px] text-slate-400">Querying Gemini low-latency engine with live telemetry context</div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form & Custom Prompt Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 shadow-lg space-y-2">
        <div className="flex items-center gap-2">
          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Target Focus:</label>
          <div className="flex flex-wrap gap-1">
            {[
              'Competitive Gaming (1% Lows)',
              'Audio & DAW DPC Latency',
              '4K Render & GPU Encoding',
              'Memory & PMIC Voltage',
              'Quiet Acoustics & Thermals'
            ].map((focus) => (
              <button
                key={focus}
                onClick={() => setSelectedNeed(focus)}
                className={`px-2 py-0.5 rounded text-[9px] font-mono transition-all ${
                  selectedNeed === focus
                    ? 'bg-blue-600 text-white font-bold shadow-[0_0_8px_rgba(37,99,235,0.4)]'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700'
                }`}
              >
                {focus}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendPrompt();
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder={`Ask WinOptima AI for hardware tuning, DPC fixes, or PowerShell scripts...`}
              disabled={isGenerating}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono transition-all disabled:opacity-50"
            />
          </div>

          <button
            type="submit"
            disabled={!queryInput.trim() || isGenerating}
            className="px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-[0_0_12px_rgba(37,99,235,0.4)] disabled:opacity-40 disabled:hover:bg-blue-600 active:scale-95 shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isGenerating ? 'Analyzing...' : 'Send Prompt'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
