export interface ProcessInfo {
  pid: number;
  name: string;
  cpu: number;
  memoryMb: number;
  gpu: number;
  diskMbPerSec: number;
  isSystem: boolean;
  priority?: 'RealTime' | 'High' | 'AboveNormal' | 'Normal' | 'BelowNormal' | 'Low';
  affinityMask?: string;
  category?: 'Game' | 'Creative' | 'Background' | 'System' | 'Overlay' | 'Driver';
}

export interface CpuCoreInfo {
  coreId: number;
  isEfficiencyCore: boolean;
  usagePercent: number;
  clockGhz: number;
  isParked: boolean;
  assignedThreads: string[];
}

export interface TelemetrySnapshot {
  timestamp: number;
  cpu: {
    overallUsage: number;
    clockGhz: number;
    temperatureC: number;
    cores: number[];
    isThrottling: boolean;
    threadCount: number;
    handleCount: number;
    cStateResidency?: number;
  };
  gpu: {
    name: string;
    usage: number;
    vramUsedMb: number;
    vramTotalMb: number;
    temperatureC: number;
    hotspotTempC: number;
    powerWatts: number;
    fanRpmPercent: number;
    videoEngineUsage: number;
  };
  memory: {
    usedMb: number;
    totalMb: number;
    commitLimitMb: number;
    committedMb: number;
    pageFaultsPerSec: number;
    standbyMb: number;
    pagedPoolMb: number;
    nonPagedPoolMb: number;
  };
  disk: {
    readMbPerSec: number;
    writeMbPerSec: number;
    activePercent: number;
    responseTimeMs: number;
    queueLength: number;
  };
  dpcLatencyUs: number; // in microseconds (target < 250us, >1000us causes audio/frame drops)
  microStutterIndex: number; // 0-100 score
  topProcesses: ProcessInfo[];
  activeApp?: string;
}

export type WindowsTelemetry = TelemetrySnapshot;

export interface SpikeEvent {
  id: string;
  timestamp: number;
  type: 'CPU_SPIKE' | 'GPU_DROP' | 'VRAM_OVERFLOW' | 'DPC_INTERRUPT' | 'DISK_STALL' | 'THERMAL_THROTTLE' | 'PAGE_FAULT_SURGE';
  severity: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  description: string;
  metricValue: string;
  threshold: string;
  culpritProcess?: string;
  suggestedFix: string;
}

export type WorkloadCategory = 'gaming' | 'creative_video' | 'creative_3d' | 'creative_audio' | 'ai_ml' | 'streaming' | 'general';

export interface WorkloadPreset {
  id: string;
  name: string;
  category: WorkloadCategory;
  description: string;
  iconName: string;
  targetApp: string;
  typicalBottlenecks: string[];
  baseTelemetry: Partial<TelemetrySnapshot>;
  spikeScenario: {
    triggerIntervalSec: number;
    spikeType: SpikeEvent['type'];
    spikeDurationSec: number;
    spikeData: Partial<TelemetrySnapshot>;
    explanation: string;
  };
}

export interface AiIssueDiagnostic {
  component: 'CPU' | 'GPU' | 'VRAM' | 'MEMORY' | 'STORAGE' | 'DPC_LATENCY' | 'BACKGROUND_SERVICES';
  issueTitle: string;
  rootCause: string;
  impact: string;
}

export interface AiSettingRecommendation {
  id: string;
  category: 'WINDOWS_KERNEL' | 'GPU_DRIVER' | 'POWER_AND_CPU' | 'MEMORY_AND_STORAGE' | 'WORKFLOW_SPECIFIC';
  title: string;
  actionDescription: string;
  powershellCommand?: string;
  registryKey?: string;
  expectedBenefit: string;
  riskLevel: 'SAFE' | 'LOW_RISK' | 'REQUIRES_REBOOT';
  applied?: boolean;
}

export interface AiAnalysisResult {
  summary: string;
  bottleneckType: 'CPU_SINGLE_THREAD' | 'VRAM_OVERFLOW' | 'GPU_BOUND' | 'DPC_LATENCY_SPIKE' | 'DISK_IO_STALL' | 'RAM_PAGEFAULT' | 'THERMAL_THROTTLE' | 'BALANCED';
  severity: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'OPTIMAL';
  estimatedPerformanceGain: string;
  diagnosedIssues: AiIssueDiagnostic[];
  recommendedSettings: AiSettingRecommendation[];
  workloadSpecificTips: string[];
  engine?: string;
}

export interface CpuZInfo {
  name: string;
  codeName: string;
  package: string;
  technology: string;
  coreVoltage: number;
  specification: string;
  family: string;
  extFamily: string;
  model: string;
  stepping: string;
  instructions: string[];
  coreSpeedMhz: number;
  multiplier: string;
  busSpeedMhz: number;
  l1Data: string;
  l1Inst: string;
  level2: string;
  level3: string;
  pCores: number;
  eCores: number;
  threads: number;
}

export interface ThrottleStopState {
  disableTurbo: boolean;
  bdProchot: boolean;
  speedShiftEnabled: boolean;
  speedShiftEpp: number; // 0 (Max Perf) -> 255 (Max Battery)
  speedStepEnabled: boolean;
  c1eEnabled: boolean;
  pl1Watts: number;
  pl2Watts: number;
  pl1Locked: boolean;
  pl2Locked: boolean;
  tauSeconds: number;
  prochotOffsetC: number;
  coreUndervoltMv: number;
  cacheUndervoltMv: number;
  activeProfile: 'Performance' | 'Game' | 'Internet' | 'Battery';
  throttleReasons: {
    thermal: boolean;
    pl1: boolean;
    pl2: boolean;
    edpOther: boolean;
    vrThermal: boolean;
  };
}

export interface GpuZInfo {
  name: string;
  gpuCode: string;
  revision: string;
  technology: string;
  dieSize: string;
  transistors: string;
  biosVersion: string;
  subvendor: string;
  busInterface: string;
  shaders: string;
  directX: string;
  pixelFillrate: string;
  textureFillrate: string;
  memoryType: string;
  busWidth: string;
  bandwidth: string;
  memorySize: string;
  gpuClockMhz: number;
  memoryClockMhz: number;
  boostClockMhz: number;
  driverVersion: string;
}

export interface AfterburnerState {
  coreVoltagePercent: number;
  coreVoltageUnlocked: boolean;
  powerLimitPercent: number;
  tempLimitC: number;
  tempPowerLinked: boolean;
  prioritizeTemp: boolean;
  coreClockOffsetMhz: number;
  memoryClockOffsetMhz: number;
  fanSpeedPercent: number;
  fanAuto: boolean;
  fanCurveEnabled: boolean;
  startupApply: boolean;
  selectedProfile: number;
  throttleFlags: {
    power: boolean;
    thermal: boolean;
    voltage: boolean;
    noLoad: boolean;
  };
}

export interface LaptopFirmwareModel {
  id: string;
  name: string;
  brand: string;
  chassis: string;
  cpuModel: string;
  gpuModel: string;
  ramType: string;
  stockSpeedMhz: number;
  maxOverclockMhz: number;
  stockVddVoltage: number;
  stockGpuVoltageMv: number;
  biosVendor: string;
  biosVersion: string;
  ecFirmware: string;
  lockedRestrictions: {
    intelUndervoltLock: boolean; // MSR 0x150 bit 20 (CFG Lock / Overclocking Lock)
    gpuVoltageLock: boolean;     // vBIOS Dynamic Boost & I2C voltage regulator lock
    ramVoltageLock: boolean;     // SPD Write Protect & PMIC High Voltage lock (DDR5/DDR4)
    xmpProfileLock: boolean;     // OEM locked BIOS XMP/EXPO menu suppression
    pl1Pl2FirmwareCap: number;   // OEM embedded controller PL1/PL2 hard cap (Watts)
    thermalProchotOffset: number;// OEM aggressive PROCHOT trigger (e.g. 86°C instead of 100°C)
  };
  bypasses: {
    undervoltLockBypassed: boolean;
    gpuVoltageBypassed: boolean;
    ramVoltageBypassed: boolean;
    xmpCustomUnlocked: boolean;
    ecPowerCapBypassed: boolean;
    prochotOffsetBypassed: boolean;
  };
}

export interface MemoryXmpState {
  memoryType: 'DDR5' | 'DDR4' | 'LPDDR5X';
  installedCapacityGb: number;
  channels: 'Dual Channel' | 'Quad Channel' | 'Single Channel';
  activeProfile: 'JEDEC_DEFAULT' | 'XMP_PROFILE_1' | 'XMP_PROFILE_2' | 'EXPO_AGGRESSIVE' | 'MANUAL_UNRESTRICTED';
  dramFrequencyMhz: number;
  casLatencyCl: number;
  trcd: number;
  trp: number;
  tras: number;
  trc: number;
  commandRate: '1T' | '2T';
  gearRatio: 'Gear 1 (1:1)' | 'Gear 2 (1:2)' | 'Gear 4 (1:4)';
  vddVoltage: number;       // VDD (e.g., 1.10V stock -> 1.45V OC)
  vddqVoltage: number;      // VDDQ
  vppVoltage: number;       // VPP (1.80V)
  pmicLocked: boolean;      // DDR5 On-Die PMIC Secure Voltage Lock
  spdWriteProtected: boolean;
  voltageRestrictionBypassed: boolean;
  xmpRestrictionBypassed: boolean;
}

export interface OptimizationItem {
  id: string;
  title: string;
  category: 'System' | 'GPU' | 'CPU' | 'Memory' | 'Latency' | 'Creative';
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  risk: 'Safe' | 'Low' | 'Requires Reboot';
  defaultEnabled: boolean;
  enabled: boolean;
  powershell: string;
  rollbackPowershell: string;
  registryScript?: string;
  rollbackRegistry?: string;
  explanation: string;
}

export interface AiPromptExchange {
  id: string;
  timestamp: number;
  userQuery: string;
  targetNeed?: string;
  response: {
    directAnswer: string;
    technicalAnalysis: string;
    systemGrade?: string;
    actionableFixes: Array<{
      title: string;
      category: string;
      script?: string;
      registry?: string;
      expectedGain: string;
    }>;
    proactiveTips: string[];
  };
  engineUsed: string;
  latencyMs: number;
}

export interface CustomReportConfig {
  title: string;
  workloadTarget: string;
  detailLevel: 'executive' | 'standard' | 'deep_kernel';
  includeTelemetryScorecard: boolean;
  includeBottleneckBreakdown: boolean;
  includeLaptopFirmwareStatus: boolean;
  includeKernelSwitchboardStatus: boolean;
  includeProcessAffinityAudit: boolean;
  includeAutomatedPowershellScript: boolean;
  includeBenchmarkProjections: boolean;
  customNotes: string;
}

export interface GeneratedCustomReport {
  reportId: string;
  generatedAt: string;
  targetWorkload: string;
  systemScore: {
    overallGrade: string;
    cpuHealth: number;
    gpuHealth: number;
    latencyScore: number;
    thermalScore: number;
    memoryScore: number;
  };
  summary: string;
  bottleneckMatrix: Array<{
    subsystem: string;
    status: 'OPTIMAL' | 'WARNING' | 'CRITICAL';
    observedMetric: string;
    rootCause: string;
    impact: string;
  }>;
  firmwareAndPowerStatus: {
    undervoltLock: string;
    pmicRamVoltage: string;
    vbiosDynamicBoost: string;
    ecPowerCeiling: string;
    prochotOffset: string;
  };
  tailoredRecommendations: Array<{
    category: string;
    step: string;
    action: string;
    powershellCmd?: string;
    regFix?: string;
    expectedGain: string;
  }>;
  benchmarkProjections: {
    metricName: string;
    currentValue: string;
    projectedValue: string;
    improvement: string;
  }[];
  completePowerShellScript: string;
  completeRegistryScript: string;
  markdownExportText: string;
}

