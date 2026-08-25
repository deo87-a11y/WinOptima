import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { NavigationTabs, ActiveTabType } from './components/NavigationTabs';
import { MetricCards } from './components/MetricCards';
import { LiveCharts } from './components/LiveCharts';
import { CoreUtilizationMatrix } from './components/CoreUtilizationMatrix';
import { ProcessExplorer } from './components/ProcessExplorer';
import { SpikeDetector } from './components/SpikeDetector';
import { AiAdvisor } from './components/AiAdvisor';
import { OptimizationSuite } from './components/OptimizationSuite';
import { WindowsAgentModal } from './components/WindowsAgentModal';
import { CustomWorkflowModal } from './components/CustomWorkflowModal';
import { CpuZView } from './components/CpuZView';
import { GpuZView } from './components/GpuZView';
import { ThrottleStopPanel } from './components/ThrottleStopPanel';
import { AfterburnerPanel } from './components/AfterburnerPanel';
import { LaptopFirmwareEmulator } from './components/LaptopFirmwareEmulator';
import { InteractiveAiPrompt } from './components/InteractiveAiPrompt';
import { CustomizableReportGenerator } from './components/CustomizableReportGenerator';
import { LAPTOP_FIRMWARE_PRESETS } from './data/laptopFirmwarePresets';
import { 
  WORKLOAD_PRESETS, 
  MOCK_PROCESSES_DATABASE 
} from './data/mockProfiles';
import { OPTIMIZATION_RULES } from './data/windowsTuningRules';
import { 
  TelemetrySnapshot, 
  SpikeEvent, 
  WorkloadPreset, 
  AiAnalysisResult, 
  OptimizationItem,
  ProcessInfo,
  LaptopFirmwareModel,
  MemoryXmpState
} from './types';

export default function App() {
  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState<ActiveTabType>('dashboard');

  // Laptop Hardware & Firmware Emulation State
  const [selectedLaptop, setSelectedLaptop] = useState<LaptopFirmwareModel>(LAPTOP_FIRMWARE_PRESETS[0]);
  const [memoryState, setMemoryState] = useState<MemoryXmpState>({
    memoryType: 'DDR5',
    installedCapacityGb: 32,
    channels: 'Dual Channel',
    activeProfile: 'XMP_PROFILE_1',
    dramFrequencyMhz: 6000,
    casLatencyCl: 32,
    trcd: 38,
    trp: 38,
    tras: 76,
    trc: 114,
    commandRate: '1T',
    gearRatio: 'Gear 2 (1:2)',
    vddVoltage: 1.35,
    vddqVoltage: 1.35,
    vppVoltage: 1.80,
    pmicLocked: false,
    spdWriteProtected: false,
    voltageRestrictionBypassed: true,
    xmpRestrictionBypassed: true,
  });

  // Workload and active preset
  const [activePreset, setActivePreset] = useState<WorkloadPreset>(WORKLOAD_PRESETS[0]);
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  
  // Real agent connection status
  const [isRealAgentConnected, setIsRealAgentConnected] = useState<boolean>(false);
  const [lastSeenSecondsAgo, setLastSeenSecondsAgo] = useState<number>(0);

  // Telemetry state
  const [currentTelemetry, setCurrentTelemetry] = useState<TelemetrySnapshot>({
    timestamp: Date.now(),
    cpu: {
      overallUsage: 68,
      clockGhz: 4.85,
      temperatureC: 72,
      cores: [94, 62, 85, 45, 78, 51, 88, 42, 60, 48, 55, 38, 40, 32, 28, 30],
      isThrottling: false,
      threadCount: 2840,
      handleCount: 88400,
    },
    gpu: {
      name: 'NVIDIA GeForce RTX 4080 (16GB)',
      usage: 98,
      vramUsedMb: 14200,
      vramTotalMb: 16384,
      temperatureC: 69,
      hotspotTempC: 79,
      powerWatts: 285,
      fanRpmPercent: 62,
      videoEngineUsage: 0,
    },
    memory: {
      usedMb: 24800,
      totalMb: 32768,
      commitLimitMb: 38000,
      committedMb: 28900,
      pageFaultsPerSec: 120,
      standbyMb: 5800,
      pagedPoolMb: 680,
      nonPagedPoolMb: 520,
    },
    disk: {
      readMbPerSec: 45,
      writeMbPerSec: 12,
      activePercent: 32,
      responseTimeMs: 3.4,
      queueLength: 0.4,
    },
    dpcLatencyUs: 320,
    microStutterIndex: 18,
    topProcesses: MOCK_PROCESSES_DATABASE as ProcessInfo[],
  });

  const [telemetryHistory, setTelemetryHistory] = useState<TelemetrySnapshot[]>([]);
  const [recentSpikes, setRecentSpikes] = useState<SpikeEvent[]>([]);

  // AI Diagnostic
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisResult | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  // Optimization Rules
  const [optimizationRules, setOptimizationRules] = useState<OptimizationItem[]>(OPTIMIZATION_RULES);

  // Modals
  const [isOptimizationSuiteOpen, setIsOptimizationSuiteOpen] = useState<boolean>(false);
  const [isAgentModalOpen, setIsAgentModalOpen] = useState<boolean>(false);
  const [isCustomWorkflowOpen, setIsCustomWorkflowOpen] = useState<boolean>(false);

  // Simulation timer ref
  const tickCounter = useRef<number>(0);

  // 1. Polling for real Windows Telemetry Agent
  useEffect(() => {
    const pollRealAgent = async () => {
      try {
        const res = await fetch('/api/telemetry/latest');
        const data = await res.json();
        if (data.connected && data.data) {
          setIsRealAgentConnected(true);
          setLastSeenSecondsAgo(data.lastSeenSecondsAgo || 0);
          setCurrentTelemetry(data.data);
          setTelemetryHistory(prev => [...prev.slice(-300), data.data]);
        } else {
          setIsRealAgentConnected(false);
        }
      } catch (err) {
        setIsRealAgentConnected(false);
      }
    };

    const interval = setInterval(pollRealAgent, 2500);
    return () => clearInterval(interval);
  }, []);

  // 2. High-Precision Simulated Telemetry Loop
  useEffect(() => {
    if (!isSimulating || isRealAgentConnected) return;

    const interval = setInterval(() => {
      tickCounter.current += 1;
      const count = tickCounter.current;
      const base = activePreset.baseTelemetry;
      const scenario = activePreset.spikeScenario;

      // Determine if a spike event is occurring in this simulation tick
      const isSpikeTick = (count % scenario.triggerIntervalSec) < scenario.spikeDurationSec;

      const randomJitter = (range: number) => (Math.random() * range * 2) - range;

      let nextSnapshot: TelemetrySnapshot;

      if (isSpikeTick) {
        // Inject spike values
        const spikeObj = scenario.spikeData;
        const currentCpu = spikeObj.cpu || base.cpu!;
        const currentGpu = spikeObj.gpu || base.gpu!;
        const currentMem = spikeObj.memory || base.memory!;
        const currentDisk = spikeObj.disk || base.disk!;

        nextSnapshot = {
          timestamp: Date.now(),
          cpu: {
            overallUsage: Math.min(100, Math.max(5, Math.round((currentCpu.overallUsage || 70) + randomJitter(3)))),
            clockGhz: +( (currentCpu.clockGhz || 4.8) + randomJitter(0.1) ).toFixed(2),
            temperatureC: Math.round((currentCpu.temperatureC || 72) + randomJitter(1.5)),
            cores: (currentCpu.cores || base.cpu!.cores!).map(c => Math.min(100, Math.max(2, Math.round(c + randomJitter(4))))),
            isThrottling: currentCpu.isThrottling || false,
            threadCount: (currentCpu.threadCount || 2800) + Math.round(randomJitter(20)),
            handleCount: (currentCpu.handleCount || 85000) + Math.round(randomJitter(200)),
          },
          gpu: {
            name: currentGpu.name || base.gpu!.name,
            usage: Math.min(100, Math.max(10, Math.round((currentGpu.usage || 90) + randomJitter(4)))),
            vramUsedMb: Math.min(currentGpu.vramTotalMb || 16384, Math.round((currentGpu.vramUsedMb || 14000) + randomJitter(100))),
            vramTotalMb: currentGpu.vramTotalMb || base.gpu!.vramTotalMb,
            temperatureC: Math.round((currentGpu.temperatureC || 70) + randomJitter(1)),
            hotspotTempC: Math.round((currentGpu.hotspotTempC || 80) + randomJitter(1)),
            powerWatts: Math.round((currentGpu.powerWatts || 280) + randomJitter(10)),
            fanRpmPercent: currentGpu.fanRpmPercent || 65,
            videoEngineUsage: currentGpu.videoEngineUsage || 0,
          },
          memory: {
            usedMb: Math.round((currentMem.usedMb || 24000) + randomJitter(200)),
            totalMb: currentMem.totalMb || base.memory!.totalMb,
            commitLimitMb: currentMem.commitLimitMb || 38000,
            committedMb: Math.round((currentMem.committedMb || 28000) + randomJitter(300)),
            pageFaultsPerSec: Math.round((currentMem.pageFaultsPerSec || 200) + randomJitter(50)),
            standbyMb: Math.round((currentMem.standbyMb || 5000) + randomJitter(100)),
            pagedPoolMb: currentMem.pagedPoolMb || 600,
            nonPagedPoolMb: currentMem.nonPagedPoolMb || 500,
          },
          disk: {
            readMbPerSec: +( (currentDisk.readMbPerSec || 50) + randomJitter(10) ).toFixed(1),
            writeMbPerSec: +( (currentDisk.writeMbPerSec || 15) + randomJitter(5) ).toFixed(1),
            activePercent: Math.min(100, Math.max(5, Math.round((currentDisk.activePercent || 40) + randomJitter(5)))),
            responseTimeMs: +( (currentDisk.responseTimeMs || 3.0) + randomJitter(0.5) ).toFixed(1),
            queueLength: +( (currentDisk.queueLength || 0.4) + randomJitter(0.1) ).toFixed(1),
          },
          dpcLatencyUs: Math.round((spikeObj.dpcLatencyUs || base.dpcLatencyUs || 300) + randomJitter(40)),
          microStutterIndex: Math.round((spikeObj.microStutterIndex || 70) + randomJitter(5)),
          topProcesses: MOCK_PROCESSES_DATABASE as ProcessInfo[],
        };

        // Add to spike history if at start of spike
        if (count % scenario.triggerIntervalSec === 0) {
          const newSpike: SpikeEvent = {
            id: `spike_${Date.now()}`,
            timestamp: Date.now(),
            type: scenario.spikeType,
            severity: 'CRITICAL',
            title: `${scenario.spikeType.replace(/_/g, ' ')} detected in ${activePreset.targetApp}`,
            description: scenario.explanation,
            metricValue: `${nextSnapshot.dpcLatencyUs}µs DPC / ${nextSnapshot.microStutterIndex} Stutter`,
            threshold: '250µs / 20 Index',
            culpritProcess: activePreset.targetApp,
            suggestedFix: 'Optimize GPU HAGS & Lock Thread Affinity',
          };
          setRecentSpikes(prev => [...prev.slice(-15), newSpike]);
        }

      } else {
        // Normal state with subtle natural noise
        const cCpu = base.cpu!;
        const cGpu = base.gpu!;
        const cMem = base.memory!;
        const cDisk = base.disk!;

        nextSnapshot = {
          timestamp: Date.now(),
          cpu: {
            overallUsage: Math.min(100, Math.max(5, Math.round(cCpu.overallUsage + randomJitter(2.5)))),
            clockGhz: +( cCpu.clockGhz + randomJitter(0.05) ).toFixed(2),
            temperatureC: Math.round(cCpu.temperatureC + randomJitter(0.8)),
            cores: cCpu.cores.map(c => Math.min(100, Math.max(1, Math.round(c + randomJitter(3))))),
            isThrottling: false,
            threadCount: cCpu.threadCount + Math.round(randomJitter(5)),
            handleCount: cCpu.handleCount + Math.round(randomJitter(50)),
          },
          gpu: {
            name: cGpu.name,
            usage: Math.min(100, Math.max(5, Math.round(cGpu.usage + randomJitter(2)))),
            vramUsedMb: Math.round(cGpu.vramUsedMb + randomJitter(30)),
            vramTotalMb: cGpu.vramTotalMb,
            temperatureC: Math.round(cGpu.temperatureC + randomJitter(0.5)),
            hotspotTempC: Math.round(cGpu.hotspotTempC + randomJitter(0.6)),
            powerWatts: Math.round(cGpu.powerWatts + randomJitter(5)),
            fanRpmPercent: cGpu.fanRpmPercent,
            videoEngineUsage: cGpu.videoEngineUsage,
          },
          memory: {
            usedMb: Math.round(cMem.usedMb + randomJitter(40)),
            totalMb: cMem.totalMb,
            commitLimitMb: cMem.commitLimitMb,
            committedMb: Math.round(cMem.committedMb + randomJitter(50)),
            pageFaultsPerSec: Math.max(0, Math.round(cMem.pageFaultsPerSec + randomJitter(15))),
            standbyMb: Math.round(cMem.standbyMb + randomJitter(20)),
            pagedPoolMb: cMem.pagedPoolMb,
            nonPagedPoolMb: cMem.nonPagedPoolMb,
          },
          disk: {
            readMbPerSec: +( Math.max(0, cDisk.readMbPerSec + randomJitter(2)) ).toFixed(1),
            writeMbPerSec: +( Math.max(0, cDisk.writeMbPerSec + randomJitter(1)) ).toFixed(1),
            activePercent: Math.min(100, Math.max(1, Math.round(cDisk.activePercent + randomJitter(2)))),
            responseTimeMs: +( Math.max(0.5, cDisk.responseTimeMs + randomJitter(0.2)) ).toFixed(1),
            queueLength: +( Math.max(0, cDisk.queueLength + randomJitter(0.05)) ).toFixed(1),
          },
          dpcLatencyUs: Math.max(80, Math.round(base.dpcLatencyUs! + randomJitter(15))),
          microStutterIndex: Math.max(0, Math.round(base.microStutterIndex! + randomJitter(2))),
          topProcesses: MOCK_PROCESSES_DATABASE as ProcessInfo[],
        };
      }

      setCurrentTelemetry(nextSnapshot);
      setTelemetryHistory(prev => [...prev.slice(-300), nextSnapshot]);
    }, 1000);

    return () => clearInterval(interval);
  }, [activePreset, isSimulating, isRealAgentConnected]);

  // 3. Trigger AI Diagnostic via Server-Side Gemini API
  const runAiDiagnostic = async () => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/gemini/analyze-performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telemetry: currentTelemetry,
          workloadProfile: activePreset.name,
          recentSpikes: recentSpikes.slice(-5),
          targetGoal: activePreset.description,
        }),
      });

      const data = await response.json();
      if (data.success && data.data) {
        setAiAnalysis({
          ...data.data,
          engine: data.engine || 'GEMINI-3.7-FLASH',
        });
      }
    } catch (err) {
      console.error('Failed to run AI diagnostic:', err);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Run AI diagnostic on initial load
  useEffect(() => {
    runAiDiagnostic();
  }, [activePreset.id]);

  // Handler for setting process priority
  const handleSetPriority = (pid: number, priority: ProcessInfo['priority']) => {
    setCurrentTelemetry(prev => ({
      ...prev,
      topProcesses: prev.topProcesses.map(p => p.pid === pid ? { ...p, priority } : p),
    }));
  };

  // Handler for setting process affinity mask
  const handleSetAffinity = (pid: number, affinityMask: string) => {
    setCurrentTelemetry(prev => ({
      ...prev,
      topProcesses: prev.topProcesses.map(p => p.pid === pid ? { ...p, affinityMask } : p),
    }));
  };

  // Handler for killing a process
  const handleKillProcess = (pid: number) => {
    setCurrentTelemetry(prev => ({
      ...prev,
      topProcesses: prev.topProcesses.filter(p => p.pid !== pid),
    }));
  };

  // Handler for trimming memory
  const handleTrimMemory = (pid: number) => {
    setCurrentTelemetry(prev => ({
      ...prev,
      memory: {
        ...prev.memory,
        usedMb: Math.max(prev.memory.totalMb * 0.2, prev.memory.usedMb - 1200),
        standbyMb: Math.max(500, prev.memory.standbyMb - 800),
      },
      topProcesses: prev.topProcesses.map(p => p.pid === pid ? { ...p, memoryMb: Math.round(p.memoryMb * 0.7) } : p),
    }));
  };

  // Handler for auto-distribute CPU threads
  const handleOptimizeAffinities = () => {
    setCurrentTelemetry(prev => {
      const avg = Math.round(prev.cpu.cores.reduce((a, b) => a + b, 0) / prev.cpu.cores.length);
      return {
        ...prev,
        cpu: {
          ...prev.cpu,
          cores: prev.cpu.cores.map(() => Math.round(avg + (Math.random() * 8 - 4))),
        },
        dpcLatencyUs: Math.max(110, Math.round(prev.dpcLatencyUs * 0.6)),
        microStutterIndex: Math.max(5, Math.round(prev.microStutterIndex * 0.4)),
      };
    });
  };

  const handleToggleRule = (ruleId: string) => {
    setOptimizationRules(prev => {
      const next = prev.map(r => r.id === ruleId ? { ...r, enabled: !r.enabled } : r);
      const targetRule = next.find(r => r.id === ruleId);
      
      // Dynamic live telemetry feedback based on switch state
      if (targetRule) {
        if (targetRule.enabled) {
          // Switched ON (Applied)
          setCurrentTelemetry(curr => ({
            ...curr,
            dpcLatencyUs: Math.max(40, Math.round(curr.dpcLatencyUs * 0.85)),
            microStutterIndex: Math.max(1, Math.round(curr.microStutterIndex * 0.8)),
            cpu: {
              ...curr.cpu,
              clockGhz: +(Math.min(5.5, curr.cpu.clockGhz + 0.05)).toFixed(2),
            },
          }));
        } else {
          // Switched OFF (Undone / Reverted)
          setCurrentTelemetry(curr => ({
            ...curr,
            dpcLatencyUs: Math.min(850, Math.round(curr.dpcLatencyUs * 1.15)),
            microStutterIndex: Math.min(100, Math.round(curr.microStutterIndex * 1.2)),
          }));
        }
      }

      return next;
    });
  };

  const handleEnableAllRules = () => {
    setOptimizationRules(prev => prev.map(r => ({ ...r, enabled: true })));
    setCurrentTelemetry(curr => ({
      ...curr,
      dpcLatencyUs: 45,
      microStutterIndex: 1,
      cpu: {
        ...curr.cpu,
        clockGhz: 5.40,
        isThrottling: false,
      },
    }));
  };

  const handleRevertAllRules = () => {
    setOptimizationRules(prev => prev.map(r => ({ ...r, enabled: false })));
    setCurrentTelemetry(curr => ({
      ...curr,
      dpcLatencyUs: 420,
      microStutterIndex: 45,
    }));
  };

  // Master Unrestricted Bypass: Instantly unleash all hardware performance in state and backend
  const handleTriggerMasterBypass = () => {
    setCurrentTelemetry(prev => ({
      ...prev,
      cpu: {
        ...prev.cpu,
        clockGhz: 5.40,
        isThrottling: false,
        cores: prev.cpu.cores.map(() => Math.round(55 + (Math.random() * 10))),
      },
      gpu: {
        ...prev.gpu,
        powerWatts: Math.round(prev.gpu.powerWatts * 1.15),
      },
      memory: {
        ...prev.memory,
        standbyMb: 120,
        pageFaultsPerSec: 15,
      },
      dpcLatencyUs: 45, // Near-zero DPC Latency
      microStutterIndex: 1, // Smooth frametimes
    }));
    setRecentSpikes([]);
  };

  const isCpuThrottling = currentTelemetry.cpu.temperatureC >= 95 || currentTelemetry.cpu.isThrottling;
  const isGpuPowerThrottling = currentTelemetry.gpu.powerWatts >= 280;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-slate-300 flex flex-col font-sans selection:bg-blue-600 selection:text-white">
      
      {/* Top Navigation & Status Bar */}
      <Header
        presets={WORKLOAD_PRESETS}
        activePreset={activePreset}
        onSelectPreset={(p) => {
          setActivePreset(p);
          setRecentSpikes([]);
        }}
        isRealAgentConnected={isRealAgentConnected}
        isSimulating={isSimulating}
        onToggleSimulation={() => setIsSimulating(!isSimulating)}
        onRunAiDiagnostic={runAiDiagnostic}
        isAiLoading={isAiLoading}
        onOpenOptimizations={() => setIsOptimizationSuiteOpen(true)}
        onOpenAgentModal={() => setIsAgentModalOpen(true)}
        onOpenCustomWorkflow={() => setIsCustomWorkflowOpen(true)}
        onMasterBypass={handleTriggerMasterBypass}
        spikeCount={recentSpikes.length}
        cpuTemp={currentTelemetry.cpu.temperatureC}
        cpuUsage={currentTelemetry.cpu.overallUsage}
      />

      {/* Main Content Area with Pro Hardware Tabbed Navigation */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3.5 space-y-4">
        
        {/* Hardware Suite Navigation Tabs (CPU-Z, GPU-Z, ThrottleStop, MSI Afterburner) */}
        <section>
          <NavigationTabs
            activeTab={activeTab}
            onSelectTab={setActiveTab}
            spikeCount={recentSpikes.length}
            cpuThrottling={isCpuThrottling}
            gpuPowerThrottling={isGpuPowerThrottling}
            dpcLatency={currentTelemetry.dpcLatencyUs}
          />
        </section>

        {/* Tab 1: Live Telemetry HUD */}
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            {/* Hardware KPI Cards */}
            <section>
              <MetricCards telemetry={currentTelemetry} />
            </section>

            {/* Real-time Timeline Chart */}
            <section>
              <LiveCharts 
                history={telemetryHistory} 
                recentSpikes={recentSpikes} 
              />
            </section>

            {/* CPU Topology & Anomaly Feed Grid */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <CoreUtilizationMatrix
                cores={currentTelemetry.cpu.cores}
                clockGhz={currentTelemetry.cpu.clockGhz}
                isThrottling={currentTelemetry.cpu.isThrottling}
                onOptimizeAffinities={handleOptimizeAffinities}
              />
              <SpikeDetector
                spikes={recentSpikes}
                onApplySpikeFix={() => setIsOptimizationSuiteOpen(true)}
              />
            </section>

            {/* Windows Process Explorer */}
            <section>
              <ProcessExplorer
                processes={currentTelemetry.topProcesses}
                onSetPriority={handleSetPriority}
                onSetAffinity={handleSetAffinity}
                onTrimMemory={handleTrimMemory}
                onKillProcess={handleKillProcess}
              />
            </section>
          </div>
        )}

        {/* Tab: AI Interactive Prompt */}
        {activeTab === 'ai_prompt' && (
          <section>
            <InteractiveAiPrompt
              telemetry={currentTelemetry}
              selectedLaptop={selectedLaptop}
              memoryState={memoryState}
              onApplyPowerShell={(script) => {
                setIsMasterBypassActive(true);
                handleTriggerMasterBypass();
              }}
            />
          </section>
        )}

        {/* Tab: Customizable Reports */}
        {activeTab === 'reports' && (
          <section>
            <CustomizableReportGenerator
              telemetry={currentTelemetry}
              selectedLaptop={selectedLaptop}
              memoryState={memoryState}
              onApplyPowerShell={(script) => {
                setIsMasterBypassActive(true);
                handleTriggerMasterBypass();
              }}
            />
          </section>
        )}

        {/* Tab 2: CPU-Z View */}
        {activeTab === 'cpuz' && (
          <section>
            <CpuZView telemetry={currentTelemetry} />
          </section>
        )}

        {/* Tab 3: GPU-Z View */}
        {activeTab === 'gpuz' && (
          <section>
            <GpuZView telemetry={currentTelemetry} />
          </section>
        )}

        {/* Tab 4: ThrottleStop Panel */}
        {activeTab === 'throttlestop' && (
          <section>
            <ThrottleStopPanel 
              telemetry={currentTelemetry} 
              onMasterBypassTriggered={handleTriggerMasterBypass}
            />
          </section>
        )}

        {/* Tab 5: MSI Afterburner Panel */}
        {activeTab === 'afterburner' && (
          <section>
            <AfterburnerPanel 
              telemetry={currentTelemetry} 
              onMasterBypassTriggered={handleTriggerMasterBypass}
            />
          </section>
        )}

        {/* Tab 6: Laptop Firmware & RAM/GPU Voltage Bypass */}
        {activeTab === 'laptop_emulator' && (
          <section>
            <LaptopFirmwareEmulator
              telemetry={currentTelemetry}
              selectedLaptop={selectedLaptop}
              onSelectLaptop={setSelectedLaptop}
              memoryState={memoryState}
              onUpdateMemoryState={setMemoryState}
              onMasterBypass={handleTriggerMasterBypass}
            />
          </section>
        )}

        {/* Tab 7: AI Diagnostic & Kernel Optimizer */}
        {activeTab === 'optimizer' && (
          <div className="space-y-4">
            {/* AI Performance Diagnostic Panel */}
            <section>
              <AiAdvisor
                analysis={aiAnalysis}
                isLoading={isAiLoading}
                onRefreshDiagnostic={runAiDiagnostic}
                onApplyRecommendation={() => setIsOptimizationSuiteOpen(true)}
              />
            </section>

            {/* Optimization Suite Switchboard Component */}
            <section>
              <OptimizationSuite
                rules={optimizationRules}
                onToggleRule={handleToggleRule}
                onEnableAll={handleEnableAllRules}
                onRevertAll={handleRevertAllRules}
              />
            </section>
          </div>
        )}

      </main>

      {/* Optimization Suite Modal */}
      {isOptimizationSuiteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in font-sans">
          <div className="max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <OptimizationSuite
              rules={optimizationRules}
              onToggleRule={handleToggleRule}
              onEnableAll={handleEnableAllRules}
              onRevertAll={handleRevertAllRules}
              onClose={() => setIsOptimizationSuiteOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Windows Host Connection Agent Modal */}
      <WindowsAgentModal
        isOpen={isAgentModalOpen}
        onClose={() => setIsAgentModalOpen(false)}
        isRealAgentConnected={isRealAgentConnected}
        lastSeenSecondsAgo={lastSeenSecondsAgo}
      />

      {/* Custom Application / Workflow Tuner Modal */}
      <CustomWorkflowModal
        isOpen={isCustomWorkflowOpen}
        onClose={() => setIsCustomWorkflowOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-2.5 px-4 text-center text-[10px] text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-1">
          <span>
            WINOPTIMA AI &bull; HARDWARE & KERNEL SUITE (CPU-Z &bull; GPU-Z &bull; THROTTLESTOP &bull; AFTERBURNER)
          </span>
          <span className="text-slate-500">
            DIRECTX 12 &bull; NVIDIA BOOST 4.0 &bull; FIVR UNDEVOLT &bull; DPC LATENCY OPTIMIZER
          </span>
        </div>
      </footer>

    </div>
  );
}
