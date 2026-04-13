import React, { useState } from 'react';
import { Layers, MousePointer2, Plus, Play, Info, Save, Trash2 } from 'lucide-react';
import { StrategyCanvas } from './StrategyCanvas';
import { NodeLibrary } from './NodeLibrary';
import { ChaosEngine } from './ChaosEngine';
import { useSimulationStore } from '../../store/useSimulationStore';

export const WarRoomView: React.FC = () => {
  const { 
    isAutoResponseActive, 
    toggleAutoResponse, 
    treasury, 
    executionLogs,
    removeNode 
  } = useSimulationStore();
  
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  return (
    <div className="w-full h-full flex flex-col bg-[#05080f] overflow-hidden">
      {/* Header Bar */}
      <div className="h-16 border-b flex items-center justify-between px-6 z-20 bg-slate-900/40 backdrop-blur-md" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-widest text-secondary font-bold">Resilience Engine</span>
            <span className="text-sm font-semibold text-white">Strategic Response Architect v1.0</span>
          </div>
          
          <div className="h-8 w-px bg-slate-700/50" />
          
          <div className="flex gap-1 bg-black/40 p-1 rounded-lg border border-slate-800">
            <ToolButton icon={<MousePointer2 size={16} />} active />
            <ToolButton icon={<Layers size={16} />} />
            <ToolButton icon={<Plus size={16} />} />
          </div>
        </div>

        <div className="flex items-center gap-4">
           <div className="flex flex-col items-end mr-4">
             <span className="text-[10px] text-secondary uppercase font-bold tracking-tighter">Response Treasury</span>
             <span className="text-amber font-mono text-lg">${(treasury / 1000000).toFixed(2)}M</span>
           </div>

           <button 
             onClick={toggleAutoResponse}
             className={`flex items-center gap-2 px-6 py-2 rounded-full font-bold transition-all border-none cursor-pointer ${isAutoResponseActive ? 'bg-red text-white' : 'bg-green text-white shadow-[0_0_20px_rgba(16,185,129,0.3)]'}`}
           >
             <Play size={16} className={isAutoResponseActive ? 'hidden' : 'block'} />
             {isAutoResponseActive ? 'DEPLOYED & MONITORING' : 'INITIATE AUTO-RESPONSE'}
           </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Side: Library */}
        <NodeLibrary />

        {/* Center: Canvas */}
        <div className="flex-1 relative bg-[radial-gradient(circle_at_center,_#0f172a_0%,_#05080f_100%)]">
           <StrategyCanvas onSelectNode={setSelectedNodeId} />
           
           {/* Mini Map Navigation / Watermark */}
           <div className="absolute bottom-6 left-6 pointer-events-none opacity-20 hidden lg:block">
              <div className="flex items-center gap-2 text-secondary">
                <Info size={14} />
                <span className="text-[10px] tracking-wide uppercase">Tactical Logic Grid | Tier-1 Clearance Only</span>
              </div>
           </div>
        </div>

          {/* Node Props */}
          <div className="p-5 border-b flex-none overflow-y-auto" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
             <ChaosEngine />
          </div>

          <div className="p-5 border-b flex-1 overflow-y-auto" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
             <h3 className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Component Profile</h3>
             {selectedNodeId ? (
               <div className="flex flex-col gap-4">
                 <div className="bg-black/30 p-4 rounded border border-amber/20">
                    <div className="text-secondary text-[10px] uppercase mb-1">Entity Reference</div>
                    <div className="text-white font-mono text-xs">{selectedNodeId}</div>
                 </div>
                 <button 
                  onClick={() => { removeNode(selectedNodeId); setSelectedNodeId(null); }}
                  className="flex items-center justify-center gap-2 w-full py-2 rounded bg-red/10 text-red border border-red/30 hover:bg-red/20 transition-all cursor-pointer font-bold text-xs"
                 >
                   <Trash2 size={14} /> DE-COMMISSION NODE
                 </button>
               </div>
             ) : (
               <div className="text-center py-10 opacity-30">
                 <MousePointer2 size={32} className="mx-auto mb-2" />
                 <p className="text-xs">Select a node to view properties</p>
               </div>
             )}
          </div>

          {/* Execution History */}
          <div className="h-1/2 p-5 flex flex-col overflow-hidden">
            <h3 className="text-xs font-bold text-secondary uppercase tracking-widest mb-4">Command History</h3>
            <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3 custom-scrollbar">
              {executionLogs.length === 0 ? (
                <div className="text-[10px] text-secondary/40 italic text-center py-10">No active deployments logs detected.</div>
              ) : (
                executionLogs.map(log => (
                  <div key={log.id} className="border-l-2 pl-3 py-1 flex flex-col gap-1" style={{ borderColor: 'var(--accent-blue)' }}>
                    <div className="text-[10px] text-white/90 font-bold">{log.message}</div>
                    <div className="flex justify-between items-center text-[9px] text-secondary/70">
                      <span className="font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      <span className="text-amber">-${(log.cost / 1000).toFixed(0)}K</span>
                    </div>
                  </div>
                ))
              )}
            </div>
            <button className="mt-4 w-full py-2 bg-slate-800/50 hover:bg-slate-800 text-white rounded text-xs font-bold flex items-center justify-center gap-2 border-none cursor-pointer transition-colors">
              <Save size={14} /> EXPORT TRANSCRIPT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const ToolButton = ({ icon, active = false }: { icon: React.ReactNode, active?: boolean }) => (
  <button className={`p-2 rounded transition-all cursor-pointer border-none ${active ? 'bg-amber text-black' : 'text-secondary hover:text-white bg-transparent hover:bg-white/5'}`}>
    {icon}
  </button>
);
