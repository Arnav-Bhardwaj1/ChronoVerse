import React from 'react';
import { Zap, ShieldCheck, Activity, Info } from 'lucide-react';

export const NodeLibrary: React.FC = () => {
  const onDragStart = (e: React.DragEvent, type: string, label: string, action?: string) => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.setData('nodeLabel', label);
    if (action) e.dataTransfer.setData('nodeAction', action);
  };

  return (
    <div className="w-72 border-r bg-slate-900/40 backdrop-blur-lg flex flex-col z-20" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
      <div className="p-5 border-b" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
        <h3 className="text-[10px] font-bold text-secondary uppercase tracking-[0.2em] mb-4">Logistics Toolbox</h3>
        <p className="text-[11px] text-secondary leading-relaxed">Drag components onto the Tactical Grid to architect your recovery sequence.</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-6 custom-scrollbar">
        {/* Category: Triggers */}
        <div>
          <h4 className="text-[9px] font-bold text-amber uppercase mb-3 px-1 border-l-2 border-amber/40 pl-2">Trigger Protocols</h4>
          <div className="grid grid-cols-1 gap-2">
            <LibraryItem 
              icon={<Zap size={14} className="text-amber" />} 
              label="Weather Anomaly" 
              type="trigger"
              onDragStart={(e) => onDragStart(e, 'trigger', 'Weather Alert')}
            />
            <LibraryItem 
              icon={<Zap size={14} className="text-amber" />} 
              label="Industrial Strike" 
              type="trigger"
              onDragStart={(e) => onDragStart(e, 'trigger', 'Port Strike')}
            />
            <LibraryItem 
              icon={<Zap size={14} className="text-amber" />} 
              label="Political Shift" 
              type="trigger"
              onDragStart={(e) => onDragStart(e, 'trigger', 'Geopolitical Risk')}
            />
          </div>
        </div>

        {/* Category: Actions */}
        <div>
          <h4 className="text-[9px] font-bold text-green uppercase mb-3 px-1 border-l-2 border-green/40 pl-2">Response Actions</h4>
          <div className="grid grid-cols-1 gap-2">
            <LibraryItem 
              icon={<ShieldCheck size={14} className="text-green" />} 
              label="Reroute Logistics" 
              type="action"
              onDragStart={(e) => onDragStart(e, 'action', 'Reroute Logistics', 'reroute')}
            />
            <LibraryItem 
              icon={<ShieldCheck size={14} className="text-green" />} 
              label="Buffer Inventory" 
              type="action"
              onDragStart={(e) => onDragStart(e, 'action', 'Buffer Inventory', 'buffer')}
            />
            <LibraryItem 
              icon={<ShieldCheck size={14} className="text-green" />} 
              label="Capacity Boost" 
              type="action"
              onDragStart={(e) => onDragStart(e, 'action', 'Capacity Boost', 'capacity_boost')}
            />
          </div>
        </div>

        {/* Category: Advanced */}
        <div>
          <h4 className="text-[9px] font-bold text-blue-400 uppercase mb-3 px-1 border-l-2 border-blue-400/40 pl-2">Conditionals</h4>
          <div className="opacity-40 pointer-events-none italic text-[10px] text-center py-4 border border-dashed border-white/10 rounded">
            Neural Logic Processing <br/> (Requires Level 2 Clearance)
          </div>
        </div>
      </div>

      <div className="p-4 bg-black/40 text-[9px] space-y-2 text-secondary/60">
        <div className="flex items-center gap-2">
           <Info size={10} />
           <span>Actions consume Treasury funds relative to severity.</span>
        </div>
        <p>Deploy strategies to enable autonomous mitigation in Live Map mode.</p>
      </div>
    </div>
  );
};

const LibraryItem = ({ 
  icon, 
  label, 
  onDragStart 
}: { 
  icon: React.ReactNode, 
  label: string, 
  type: string,
  onDragStart: (e: React.DragEvent) => void 
}) => (
  <div 
    draggable
    onDragStart={onDragStart}
    className="flex items-center gap-3 p-3 rounded bg-slate-800/20 border border-slate-700/50 hover:bg-slate-700/50 transition-all cursor-grab active:cursor-grabbing group shadow-lg"
  >
     <div className="bg-black/30 p-1.5 rounded">{icon}</div>
     <span className="text-[11px] font-medium text-white/90 group-hover:text-white">{label}</span>
  </div>
);
