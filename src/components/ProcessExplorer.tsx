import React, { useState, useEffect, useRef } from 'react';
import { 
  Layers, 
  Search, 
  ArrowUpDown,
  Cpu,
  Trash2,
  Zap,
  ShieldAlert,
  Gauge,
  Sliders,
  Check,
  Power,
  RefreshCw,
  Sparkles,
  Info,
  Terminal
} from 'lucide-react';
import { ProcessInfo } from '../types';

interface ProcessExplorerProps {
  processes: ProcessInfo[];
  onSetPriority: (pid: number, priority: ProcessInfo['priority']) => void;
  onSetAffinity?: (pid: number, affinityMask: string) => void;
  onTrimMemory: (pid: number) => void;
  onKillProcess?: (pid: number) => void;
}

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  process: ProcessInfo | null;
}

export const ProcessExplorer: React.FC<ProcessExplorerProps> = ({
  processes,
  onSetPriority,
  onSetAffinity,
  onTrimMemory,
  onKillProcess,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'cpu' | 'memoryMb' | 'gpu' | 'diskMbPerSec'>('cpu');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');
  const [selectedPid, setSelectedPid] = useState<number | null>(null);
  
  // Custom Right-Click Context Menu State
  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    process: null,
  });

  // Affinity Dialog Sub-Modal
  const [affinityModalProcess, setAffinityModalProcess] = useState<ProcessInfo | null>(null);
  const [selectedCores, setSelectedCores] = useState<boolean[]>(new Array(16).fill(true));

  // Action Notification Banner
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  // Close context menu on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setContextMenu(prev => ({ ...prev, visible: false }));
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setContextMenu(prev => ({ ...prev, visible: false }));
        setAffinityModalProcess(null);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Filter & Sort
  const filtered = processes.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.pid.toString().includes(searchTerm);
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesCategory;
  }).sort((a, b) => {
    const valA = a[sortBy];
    const valB = b[sortBy];
    return sortOrder === 'desc' ? valB - valA : valA - valB;
  });

  const handleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleContextMenu = (e: React.MouseEvent, process: ProcessInfo) => {
    e.preventDefault();
    setSelectedPid(process.pid);

    // Calculate boundary positions so the menu stays inside the viewport
    const menuWidth = 230;
    const menuHeight = 310;
    let clickX = e.clientX;
    let clickY = e.clientY;

    if (clickX + menuWidth > window.innerWidth) {
      clickX = window.innerWidth - menuWidth - 10;
    }
    if (clickY + menuHeight > window.innerHeight) {
      clickY = window.innerHeight - menuHeight - 10;
    }

    setContextMenu({
      visible: true,
      x: clickX,
      y: clickY,
      process,
    });
  };

  const triggerNotice = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const executePriorityChange = (pid: number, priority: ProcessInfo['priority'], name: string) => {
    onSetPriority(pid, priority);
    triggerNotice(`Set priority of "${name}" (PID: ${pid}) to ${priority}`);
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  const executeTrimMemory = (pid: number, name: string) => {
    onTrimMemory(pid);
    triggerNotice(`Purged Working Set Memory for "${name}" (PID: ${pid})`);
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  const executeKillProcess = (pid: number, name: string) => {
    if (onKillProcess) {
      onKillProcess(pid);
    }
    triggerNotice(`Terminated process "${name}" (PID: ${pid}) via TaskKill`);
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  const openAffinityModal = (process: ProcessInfo) => {
    setAffinityModalProcess(process);
    setContextMenu(prev => ({ ...prev, visible: false }));
  };

  const applyAffinity = () => {
    if (!affinityModalProcess) return;
    const mask = selectedCores.map((c, i) => (c ? `CPU${i}` : null)).filter(Boolean).join(',');
    if (onSetAffinity) {
      onSetAffinity(affinityModalProcess.pid, mask || 'All Cores');
    }
    triggerNotice(`Assigned CPU Affinity for "${affinityModalProcess.name}" to ${selectedCores.filter(Boolean).length} Cores`);
    setAffinityModalProcess(null);
  };

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3.5 shadow-md flex flex-col h-full relative">
      
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 mb-2.5">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-500" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Windows Process & Task Telemetry
              </span>
              <span className="text-[9px] font-mono text-slate-400">({processes.length} TASKS)</span>
              <span className="px-1.5 py-0.2 rounded bg-blue-950/70 border border-blue-800/60 text-blue-400 text-[9px] font-mono font-semibold hidden md:inline">
                💡 Right-Click Any Row for Context Menu
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Live CPU, GPU 3D, VRAM, and Disk I/O consumption per application thread
            </div>
          </div>
        </div>

        {/* Search & Category Filter */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-44">
            <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              placeholder="Filter by name or PID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded pl-7 pr-2 py-1 text-[11px] text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-slate-300 focus:outline-none focus:border-blue-500 font-mono cursor-pointer"
          >
            <option value="All">All Types</option>
            <option value="Game">Gaming</option>
            <option value="Creative">Creative / VST</option>
            <option value="Background">Background Bloat</option>
            <option value="Overlay">Overlays</option>
            <option value="System">Windows System</option>
          </select>
        </div>
      </div>

      {/* Action Notification */}
      {actionNotice && (
        <div className="mb-2 p-1.5 rounded bg-emerald-950/80 border border-emerald-600/70 text-emerald-300 font-mono text-[10px] flex items-center justify-between animate-fade-in shadow-lg">
          <div className="flex items-center gap-1.5">
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span>{actionNotice}</span>
          </div>
          <button 
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-white text-[9px] px-1 font-bold"
          >
            ✕
          </button>
        </div>
      )}

      {/* Process Table */}
      <div className="overflow-x-auto border border-slate-800 rounded max-h-72 overflow-y-auto select-none">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 text-[10px] font-bold uppercase tracking-wider sticky top-0 border-b border-slate-800 z-10 font-mono">
            <tr>
              <th className="py-1.5 px-2.5">Process Name / PID</th>
              <th className="py-1.5 px-2.5 cursor-pointer hover:text-blue-400" onClick={() => handleSort('cpu')}>
                <span className="flex items-center gap-1">
                  CPU <ArrowUpDown className="w-2.5 h-2.5" />
                </span>
              </th>
              <th className="py-1.5 px-2.5 cursor-pointer hover:text-emerald-400" onClick={() => handleSort('gpu')}>
                <span className="flex items-center gap-1">
                  GPU 3D <ArrowUpDown className="w-2.5 h-2.5" />
                </span>
              </th>
              <th className="py-1.5 px-2.5 cursor-pointer hover:text-blue-400" onClick={() => handleSort('memoryMb')}>
                <span className="flex items-center gap-1">
                  RAM <ArrowUpDown className="w-2.5 h-2.5" />
                </span>
              </th>
              <th className="py-1.5 px-2.5 cursor-pointer hover:text-amber-400" onClick={() => handleSort('diskMbPerSec')}>
                <span className="flex items-center gap-1">
                  Disk <ArrowUpDown className="w-2.5 h-2.5" />
                </span>
              </th>
              <th className="py-1.5 px-2.5">Priority</th>
              <th className="py-1.5 px-2.5 text-right">Quick Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 bg-slate-900/60 font-mono text-[11px]">
            {filtered.map(p => {
              const isSelected = selectedPid === p.pid;
              return (
                <tr
                  key={p.pid}
                  onClick={() => setSelectedPid(p.pid)}
                  onContextMenu={(e) => handleContextMenu(e, p)}
                  className={`hover:bg-slate-800/70 transition-all cursor-context-menu ${
                    isSelected ? 'bg-blue-950/40 border-l-2 border-blue-500' : ''
                  }`}
                  title="Right-click for Task Manager actions (Set Priority, CPU Affinity, Trim Memory, End Task)"
                >
                  <td className="py-1.5 px-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        p.category === 'Game' ? 'bg-blue-400' :
                        p.category === 'Creative' ? 'bg-purple-400' :
                        p.category === 'Background' ? 'bg-amber-400' : 'bg-slate-500'
                      }`} />
                      <div>
                        <div className="font-sans font-semibold text-slate-200 text-xs flex items-center gap-1">
                          {p.name}
                          {p.isSystem && (
                            <span className="text-[8px] font-mono text-slate-500 px-1 rounded bg-slate-950 border border-slate-800">
                              SYS
                            </span>
                          )}
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">PID: {p.pid}</div>
                      </div>
                    </div>
                  </td>

                  {/* CPU Usage */}
                  <td className="py-1.5 px-2.5">
                    <span className={`font-semibold ${
                      p.cpu > 40 ? 'text-rose-400' : p.cpu > 15 ? 'text-amber-400' : 'text-slate-300'
                    }`}>
                      {p.cpu.toFixed(1)}%
                    </span>
                  </td>

                  {/* GPU Usage */}
                  <td className="py-1.5 px-2.5">
                    <span className={`font-semibold ${
                      p.gpu > 50 ? 'text-emerald-400' : p.gpu > 10 ? 'text-teal-400' : 'text-slate-500'
                    }`}>
                      {p.gpu.toFixed(1)}%
                    </span>
                  </td>

                  {/* RAM */}
                  <td className="py-1.5 px-2.5 text-slate-300">
                    {p.memoryMb >= 1024 ? `${(p.memoryMb / 1024).toFixed(1)} GB` : `${p.memoryMb} MB`}
                  </td>

                  {/* Disk */}
                  <td className="py-1.5 px-2.5 text-slate-500">
                    {p.diskMbPerSec > 0 ? `${p.diskMbPerSec.toFixed(1)} M/s` : '0.0 M/s'}
                  </td>

                  {/* Priority */}
                  <td className="py-1.5 px-2.5">
                    <span className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-bold uppercase border ${
                      p.priority === 'RealTime' ? 'bg-rose-950 text-rose-300 border-rose-800' :
                      p.priority === 'High' ? 'bg-blue-950 text-blue-300 border-blue-800' :
                      p.priority === 'AboveNormal' ? 'bg-indigo-950 text-indigo-300 border-indigo-800' :
                      'bg-slate-950 text-slate-400 border-slate-800'
                    }`}>
                      {p.priority || 'Normal'}
                    </span>
                  </td>

                  {/* Quick Action Button */}
                  <td className="py-1.5 px-2.5 text-right">
                    <div className="flex items-center justify-end gap-1 font-mono">
                      <button
                        title="Right-click for full menu, or click for instant High priority"
                        onClick={(e) => {
                          e.stopPropagation();
                          executePriorityChange(p.pid, 'High', p.name);
                        }}
                        className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-blue-600 hover:bg-blue-500 text-white transition-all active:scale-95 shadow-[0_0_6px_rgba(37,99,235,0.3)]"
                      >
                        High
                      </button>

                      <button
                        title="Purge working set RAM"
                        onClick={(e) => {
                          e.stopPropagation();
                          executeTrimMemory(p.pid, p.name);
                        }}
                        className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all active:scale-95"
                      >
                        Trim
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ========================================================================= */}
      {/* NATIVE-STYLE WINDOWS RIGHT CLICK CONTEXT MENU                             */}
      {/* ========================================================================= */}
      {contextMenu.visible && contextMenu.process && (
        <div
          ref={menuRef}
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 w-56 bg-slate-950/95 backdrop-blur-md border border-slate-700/80 rounded-lg shadow-2xl py-1 text-slate-200 font-sans text-xs animate-in fade-in zoom-in-95 duration-100 divide-y divide-slate-800/80"
        >
          {/* Header Info */}
          <div className="px-3 py-1.5 bg-slate-900/90 flex items-center justify-between">
            <div className="truncate">
              <div className="font-bold text-white text-[11px] truncate">
                {contextMenu.process.name}
              </div>
              <div className="text-[9px] font-mono text-slate-400">
                PID: {contextMenu.process.pid} • {contextMenu.process.memoryMb} MB
              </div>
            </div>
            <span className="text-[8px] font-mono px-1 py-0.2 bg-blue-950 text-blue-400 border border-blue-800 rounded uppercase font-bold">
              {contextMenu.process.category || 'TASK'}
            </span>
          </div>

          {/* Section 1: Process Priority Sub-Group */}
          <div className="py-1">
            <div className="px-3 py-0.5 text-[9px] font-mono uppercase text-slate-500 font-bold flex items-center gap-1">
              <Gauge className="w-2.5 h-2.5 text-blue-400" />
              Set Priority
            </div>
            
            {(['RealTime', 'High', 'AboveNormal', 'Normal', 'BelowNormal', 'Low'] as ProcessInfo['priority'][]).map(pri => (
              <button
                key={pri}
                onClick={() => executePriorityChange(contextMenu.process!.pid, pri, contextMenu.process!.name)}
                className="w-full text-left px-3 py-1 text-[11px] font-mono flex items-center justify-between hover:bg-blue-600 hover:text-white transition-colors"
              >
                <span>{pri}</span>
                {contextMenu.process!.priority === pri && (
                  <Check className="w-3 h-3 text-emerald-400" />
                )}
              </button>
            ))}
          </div>

          {/* Section 2: CPU Affinity & Memory Operations */}
          <div className="py-1">
            <button
              onClick={() => openAffinityModal(contextMenu.process!)}
              className="w-full text-left px-3 py-1 text-[11px] flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-colors"
            >
              <Cpu className="w-3 h-3 text-cyan-400" />
              <span>Set CPU Affinity...</span>
            </button>

            <button
              onClick={() => executeTrimMemory(contextMenu.process!.pid, contextMenu.process!.name)}
              className="w-full text-left px-3 py-1 text-[11px] flex items-center gap-2 hover:bg-blue-600 hover:text-white transition-colors"
            >
              <Trash2 className="w-3 h-3 text-amber-400" />
              <span>Trim Working Set RAM</span>
            </button>
          </div>

          {/* Section 3: Danger Actions (End Task) */}
          <div className="py-1">
            <button
              onClick={() => executeKillProcess(contextMenu.process!.pid, contextMenu.process!.name)}
              className="w-full text-left px-3 py-1 text-[11px] flex items-center gap-2 hover:bg-rose-600 hover:text-white text-rose-400 font-semibold transition-colors"
            >
              <Power className="w-3 h-3 text-rose-500" />
              <span>End Process (Kill Task)</span>
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CPU AFFINITY MODAL DIALOG                                                 */}
      {/* ========================================================================= */}
      {affinityModalProcess && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-lg max-w-sm w-full p-4 shadow-2xl space-y-3 font-sans text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-400" />
                <span className="font-bold text-slate-200 text-sm">
                  Processor Affinity: {affinityModalProcess.name}
                </span>
              </div>
              <button 
                onClick={() => setAffinityModalProcess(null)}
                className="text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
              Select which CPU cores this process is permitted to execute on. Restricting non-gaming processes to E-Cores or specific P-Cores prevents frame pacing stutter.
            </p>

            {/* Core Selection Grid */}
            <div className="grid grid-cols-4 gap-2 bg-slate-950 p-3 rounded border border-slate-800">
              {selectedCores.map((enabled, index) => (
                <label 
                  key={index} 
                  className={`flex items-center gap-1.5 p-1.5 rounded cursor-pointer border text-[11px] font-mono transition-all select-none ${
                    enabled 
                      ? 'bg-blue-950/60 border-blue-600 text-blue-300 font-bold' 
                      : 'bg-slate-900 border-slate-800 text-slate-500'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => {
                      setSelectedCores(prev => {
                        const copy = [...prev];
                        copy[index] = !copy[index];
                        return copy;
                      });
                    }}
                    className="accent-blue-600 rounded"
                  />
                  <span>CPU {index}</span>
                </label>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="flex items-center justify-between gap-2 pt-1 font-mono text-[10px]">
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedCores(new Array(16).fill(true))}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  All Cores
                </button>
                <button
                  onClick={() => setSelectedCores(selectedCores.map((_, i) => i < 8))}
                  className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  P-Cores Only (0-7)
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setAffinityModalProcess(null)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={applyAffinity}
                  className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-bold"
                >
                  Apply Affinity
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
