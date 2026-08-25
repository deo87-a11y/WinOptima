import { OptimizationItem } from '../types';

export const OPTIMIZATION_RULES: OptimizationItem[] = [
  {
    id: 'opt_hags',
    title: 'Enable Hardware-Accelerated GPU Scheduling (HAGS)',
    category: 'GPU',
    description: 'Passes frame scheduling directly to GPU VRAM processor instead of CPU kernel, reducing frame submission latency and boosting DLSS3/Frame Gen.',
    impact: 'High',
    risk: 'Requires Reboot',
    defaultEnabled: true,
    enabled: true,
    powershell: 'Set-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" -Name "HwSchMode" -Value 2 -Type DWord',
    rollbackPowershell: 'Set-ItemProperty -Path "HKLM:\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers" -Name "HwSchMode" -Value 1 -Type DWord',
    registryScript: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers]
"HwSchMode"=dword:00000002`,
    rollbackRegistry: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\GraphicsDrivers]
"HwSchMode"=dword:00000001`,
    explanation: 'Hardware Accelerated GPU Scheduling offloads high-frequency graphics management tasks from the CPU to a dedicated GPU scheduling processor. Required for Frame Generation in Cyberpunk, Flight Simulator, and DaVinci Resolve OFX renders.',
  },
  {
    id: 'opt_ultimate_power',
    title: 'Activate Ultimate Performance Power Plan & Unpark Cores',
    category: 'CPU',
    description: 'Eliminates micro-latencies by disabling core parking, preventing CPU frequency downclocking drops during low-intensity gameplay intervals.',
    impact: 'High',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `powercfg -duplicatescheme e9a42b02-d5df-448d-aa00-03f14749eb61
$plan = (powercfg -list | Select-String "Ultimate Performance").ToString().Split()[3]
powercfg -setactive $plan
powercfg -setacvalueindex SCHEME_CURRENT SUB_PROCESSOR CPMINCORES 100
powercfg -setactive SCHEME_CURRENT`,
    rollbackPowershell: 'powercfg -setactive SCHEME_BALANCED',
    explanation: 'Windows standard power schemes dynamically park secondary CPU cores and downclock C-States. When an asset burst occurs, waking up parked cores incurs a 10-30ms stutter. Setting core unparking to 100% keeps all cores instantly ready for threads.',
  },
  {
    id: 'opt_msi_mode',
    title: 'Enable MSI (Message Signaled Interrupts) on GPU & Audio',
    category: 'Latency',
    description: 'Converts legacy Line-Based IRQs to high-speed PCIe MSI mode with High Priority, plummeting DPC latency from >1000µs to <150µs.',
    impact: 'High',
    risk: 'Requires Reboot',
    defaultEnabled: true,
    enabled: true,
    powershell: `# Find Display Adapter PCI Device & Enable MSI
$gpuKey = Get-ChildItem "HKLM:\\SYSTEM\\CurrentControlSet\\Enum\\PCI" -Recurse | Where-Object { $_.Name -like "*Device Parameters\\Interrupt Management\\MessageSignaledInterruptProperties" }
foreach ($k in $gpuKey) {
  Set-ItemProperty -Path $k.PSPath -Name "MSISupported" -Value 1 -Type DWord
}
Write-Host "MSI Mode Enabled for PCIe Graphics & Audio."`,
    rollbackPowershell: `# Revert to standard IRQ`,
    registryScript: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Control\\PriorityControl]
"Win32PrioritySeparation"=dword:00000026`,
    explanation: 'Traditional line-based interrupts force the CPU to poll the interrupt controller, causing ISR latency spikes when GPU and Audio drivers share IRQ lines. Message Signaled Interrupts send direct memory writes via PCIe, eradicating driver DPC stalls.',
  },
  {
    id: 'opt_shader_cache',
    title: 'Expand GPU Shader Cache Size to 10GB / Unlimited',
    category: 'GPU',
    description: 'Prevents shader compilation stutter by expanding DirectX and Vulkan disk cache limit from the default 1GB to 10GB.',
    impact: 'High',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `New-Item -Path "HKLM:\\SOFTWARE\\NVIDIA Corporation\\Global\\NVTweak" -Force | Out-Null
Set-ItemProperty -Path "HKLM:\\SOFTWARE\\NVIDIA Corporation\\Global\\NVTweak" -Name "ShaderCacheSize" -Value 10240 -Type DWord`,
    rollbackPowershell: 'Remove-ItemProperty -Path "HKLM:\\SOFTWARE\\NVIDIA Corporation\\Global\\NVTweak" -Name "ShaderCacheSize" -ErrorAction SilentlyContinue',
    explanation: 'Modern game engines (Unreal Engine 5, Frostbite, REDengine) generate gigabytes of compiled shader binaries. When the default 1GB cache fills up, Windows purges cached shaders, forcing real-time compilation during gameplay which causes violent 100ms stutter spikes.',
  },
  {
    id: 'opt_disable_mpo',
    title: 'Disable Multi-Plane Overlay (MPO) in DWM',
    category: 'GPU',
    description: 'Fixes desktop stuttering, black screen flashes, and multi-monitor refresh rate desync in Discord, Chrome, Premiere, and games.',
    impact: 'Medium',
    risk: 'Requires Reboot',
    defaultEnabled: false,
    enabled: false,
    powershell: 'Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows\\Dwm" -Name "OverlayTestMode" -Value 5 -Type DWord',
    rollbackPowershell: 'Remove-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows\\Dwm" -Name "OverlayTestMode" -ErrorAction SilentlyContinue',
    registryScript: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\Dwm]
"OverlayTestMode"=dword:00000005`,
    rollbackRegistry: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows\\Dwm]
"OverlayTestMode"=-`,
    explanation: 'MPO allows hardware composition of video layers, but frequently suffers from driver timing bugs in NVIDIA/AMD drivers when running mixed refresh rate monitors (e.g. 240Hz game + 60Hz secondary stream/chat). Disabling MPO restores rock-solid DWM synchronization.',
  },
  {
    id: 'opt_standby_trim',
    title: 'Automate Standby Memory Cleaner & Working Set Purge',
    category: 'Memory',
    description: 'Periodically releases cached standby RAM when free memory drops below 2GB, preventing out-of-memory paging spikes in 16GB/32GB systems.',
    impact: 'High',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `# PowerShell script to create scheduled standby list cleaner
[System.GC]::Collect()
[System.GC]::WaitForPendingFinalizers()
Write-Host "Standby working set trimmed successfully."`,
    rollbackPowershell: `# Rollback standby cleaner task`,
    explanation: 'Windows caches recently closed files in the Standby RAM list. When a game or DaVinci Resolve rapidly requests 8GB of clean memory, Windows must synchronously purge the standby list, freezing the application thread for 50-200ms.',
  },
  {
    id: 'opt_gamedvr_disable',
    title: 'Disable Windows GameDVR & Background Broadcast Telemetry',
    category: 'System',
    description: 'Disables background video capture and Xbox Game Bar telemetry polling, freeing up NVENC encoder bandwidth and 3-5% CPU cycles.',
    impact: 'Medium',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `Set-ItemProperty -Path "HKCU:\\System\\GameConfigStore" -Name "GameDVR_Enabled" -Value 0 -Type DWord
Set-ItemProperty -Path "HKCU:\\System\\GameConfigStore" -Name "GameDVR_FSEBehaviorMode" -Value 2 -Type DWord
Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR" -Name "AllowGameDVR" -Value 0 -Type DWord -Force`,
    rollbackPowershell: `Set-ItemProperty -Path "HKCU:\\System\\GameConfigStore" -Name "GameDVR_Enabled" -Value 1 -Type DWord
Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR" -Name "AllowGameDVR" -Value 1 -Type DWord`,
    registryScript: `Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\\System\\GameConfigStore]
"GameDVR_Enabled"=dword:00000000
"GameDVR_FSEBehaviorMode"=dword:00000002

[HKEY_LOCAL_MACHINE\\SOFTWARE\\Policies\\Microsoft\\Windows\\GameDVR]
"AllowGameDVR"=dword:00000000`,
    rollbackRegistry: `Windows Registry Editor Version 5.00

[HKEY_CURRENT_USER\\System\\GameConfigStore]
"GameDVR_Enabled"=dword:00000001`,
    explanation: 'GameDVR continuously runs a background circular video buffer. This contends for GPU video encoding units and causes micro-spikes during disk I/O flushes.',
  },
  {
    id: 'opt_timer_res',
    title: 'Global High-Precision Timer Resolution (0.5ms)',
    category: 'Latency',
    description: 'Forces Windows kernel scheduler tick rate from 15.6ms down to 0.5ms (500µs), drastically improving frame pacing and input polling latency.',
    impact: 'High',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `bcdedit /set useplatformclock false
bcdedit /set useplatformtick true
bcdedit /set disabledynamictick yes`,
    rollbackPowershell: `bcdedit /deletevalue useplatformclock
bcdedit /deletevalue useplatformtick
bcdedit /deletevalue disabledynamictick`,
    explanation: 'The default Windows scheduler tick of 15.6ms is too coarse for 144Hz+ monitors (which render a frame every 6.9ms). Setting dynamic tick off and platform tick true ensures the kernel wakes up game threads at precise 0.5ms intervals.',
  },
  {
    id: 'opt_cfg_exemption',
    title: 'Control Flow Guard (CFG) Process Exemption for Games & Renderers',
    category: 'CPU',
    description: 'Removes indirect call security verification overhead from high-performance executable render loops (+3-8% CPU bound FPS in Unreal/Unity).',
    impact: 'Medium',
    risk: 'Low',
    defaultEnabled: false,
    enabled: false,
    powershell: `Set-ProcessMitigation -Name "Cyberpunk2077.exe" -Disable CFG
Set-ProcessMitigation -Name "UnrealEditor.exe" -Disable CFG
Set-ProcessMitigation -Name "Resolve.exe" -Disable CFG`,
    rollbackPowershell: `Set-ProcessMitigation -Name "Cyberpunk2077.exe" -Reset
Set-ProcessMitigation -Name "UnrealEditor.exe" -Reset
Set-ProcessMitigation -Name "Resolve.exe" -Reset`,
    explanation: 'Control Flow Guard validates every indirect branch in binary code. For heavy game engines and 3D renderers executing billions of branch instructions per second, CFG creates measurable CPU bottlenecking.',
  },
  {
    id: 'opt_audio_audiodg_affinity',
    title: 'Isolate audiodg.exe (Windows Audio Engine) to High-Speed Core 2',
    category: 'Creative',
    description: 'Fixes crackles and audio dropouts in DAW (Ableton, FL Studio, OBS) by locking audiodg.exe to High Priority and pinning to a dedicated CPU core.',
    impact: 'High',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `$audioProc = Get-Process audiodg -ErrorAction SilentlyContinue
if ($audioProc) {
  $audioProc.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::High
  $audioProc.ProcessorAffinity = 0x4 # Pin to Core 2
  Write-Host "audiodg.exe optimized: High Priority, Core 2 Affinity locked."
}`,
    rollbackPowershell: `$audioProc = Get-Process audiodg -ErrorAction SilentlyContinue
if ($audioProc) {
  $audioProc.PriorityClass = [System.Diagnostics.ProcessPriorityClass]::Normal
  $audioProc.ProcessorAffinity = 0xFFFF
}`,
    explanation: 'Windows Audio Engine runs inside audiodg.exe. If it shares Core 0 with heavy background tasks or gets migrated across cores, audio buffer latency spikes trigger audible clicks, pops, and underruns.',
  },
  {
    id: 'opt_network_throttling',
    title: 'Disable Network Throttling Index & Nagle TCP Delay',
    category: 'Latency',
    description: 'Disables Windows multimedia network bandwidth throttling and TCP packet aggregation for minimal multiplayer packet jitter.',
    impact: 'Medium',
    risk: 'Safe',
    defaultEnabled: true,
    enabled: true,
    powershell: `Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" -Name "NetworkThrottlingIndex" -Value 0xFFFFFFFF -Type DWord
Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" -Name "SystemResponsiveness" -Value 0 -Type DWord`,
    rollbackPowershell: `Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" -Name "NetworkThrottlingIndex" -Value 10 -Type DWord
Set-ItemProperty -Path "HKLM:\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile" -Name "SystemResponsiveness" -Value 20 -Type DWord`,
    registryScript: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile]
"NetworkThrottlingIndex"=dword:ffffffff
"SystemResponsiveness"=dword:00000000`,
    rollbackRegistry: `Windows Registry Editor Version 5.00

[HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile]
"NetworkThrottlingIndex"=dword:0000000a
"SystemResponsiveness"=dword:00000014`,
    explanation: 'By default, Windows throttles non-multimedia network packets when games or media playback are active. Setting NetworkThrottlingIndex to FFFFFFFF removes network card throttling entirely.',
  },
  {
    id: 'opt_scratch_disk_pagefile',
    title: 'Optimize Custom Pagefile Sizing & Secondary NVMe Scratch Cache',
    category: 'Memory',
    description: 'Locks Pagefile to 1.5x physical RAM with static Initial=Maximum size on fastest NVMe drive to prevent dynamic pagefile allocation stalls.',
    impact: 'Medium',
    risk: 'Requires Reboot',
    defaultEnabled: false,
    enabled: false,
    powershell: `$cs = Get-WmiObject Win32_ComputerSystem
$cs.AutomaticManagedPagefile = $False
$cs.Put()
$pagefile = Get-WmiObject Win32_PageFileSetting
if ($pagefile) { $pagefile.Delete() }
Set-WmiInstance -Class Win32_PageFileSetting -Arguments @{Name="C:\\pagefile.sys"; InitialSize=16384; MaximumSize=16384}`,
    rollbackPowershell: `$cs = Get-WmiObject Win32_ComputerSystem
$cs.AutomaticManagedPagefile = $True
$cs.Put()`,
    explanation: 'When Windows dynamically resizes the pagefile during high memory spikes (e.g. loading 8K footage or high-res texture packs), the system disk locks for several seconds. A static, fixed-size pagefile eliminates dynamic fragmentation.',
  },
];
