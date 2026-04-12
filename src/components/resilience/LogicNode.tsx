import React from 'react';
import { StrategyNode, useSimulationStore } from '../../store/useSimulationStore';
import { MousePointer2, Zap, ShieldCheck, Activity } from 'lucide-react';

interface LogicNodeProps {
  node: StrategyNode;
  onDragStart: () => void;
}

export const LogicNode: React.FC<LogicNodeProps> = ({ node, onDragStart }) => {
  const { addEdge, removeNode, strategies } = useSimulationStore();

  const getIcon = () => {
    switch(node.type) {
      case 'trigger': return <Zap size={14} className="text-amber" />;
      case 'action': return <ShieldCheck size={14} className="text-green" />;
      default: return <Activity size={14} className="text-blue-400" />;
    }
  };

  const getHeaderColor = () => {
    switch(node.type) {
      case 'trigger': return 'rgba(245, 158, 11, 0.4)';
      case 'action': return 'rgba(16, 185, 129, 0.4)';
      default: return 'rgba(59, 130, 246, 0.4)';
    }
  };

  // Connection logic: Click a port to start/end an edge
  const handlePortClick = (e: React.MouseEvent, portType: 'in' | 'out') => {
    e.stopPropagation();
    // In a full implementation, we'd have a 'connecting' state in the store.
    // For this MVP feature, we'll implement a simple "Select Source -> Select Target" flow if desired.
    // For now, let's just allow deleting nodes.
  };

  const nodeWidth = 180;
  const nodeHeight = 80;

  return (
    <g 
      transform={`translate(${node.x}, ${node.y})`}
      onMouseDown={(e) => { e.stopPropagation(); onDragStart(); }}
      className="cursor-grab active:cursor-grabbing select-none"
    >
      {/* Glow Effect */}
      <rect 
        x="-5" y="-5" 
        width={nodeWidth + 10} height={nodeHeight + 10} 
        rx="12" fill={getHeaderColor()} 
        filter="url(#glow)" 
        opacity="0.1" 
      />

      <foreignObject width={nodeWidth} height={nodeHeight} rx="10">
        <div 
          className="w-full h-full flex flex-col glass-panel overflow-hidden border"
          style={{ 
            borderColor: 'rgba(255, 255, 255, 0.1)', 
            background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.9) 0%, rgba(5, 8, 15, 0.95) 100%)' 
          }}
        >
          {/* Node Header */}
          <div className="px-3 py-2 flex items-center justify-between border-b" style={{ borderColor: 'rgba(255, 255, 255, 0.05)', backgroundColor: getHeaderColor() }}>
            <div className="flex items-center gap-2">
              {getIcon()}
              <span className="text-[10px] font-bold text-white uppercase tracking-tight">{node.type}</span>
            </div>
            <MousePointer2 size={10} className="text-secondary/50" />
          </div>

          {/* Node Body */}
          <div className="p-3 flex-1 flex flex-col justify-center">
             <div className="text-[11px] font-bold text-white leading-tight mb-1">{node.label}</div>
             <div className="text-[9px] text-secondary font-mono truncate">
                {node.config.eventType ? `IF ${node.config.eventType.toUpperCase()}` : ''}
                {node.config.action ? `EXEC ${node.config.action.toUpperCase()}` : ''}
             </div>
          </div>
        </div>
      </foreignObject>

      {/* Connection Ports */}
      {node.type !== 'trigger' && (
        <circle 
          cx="0" cy={nodeHeight / 2} r="4" 
          fill="#3b82f6" stroke="#05080f" strokeWidth="2"
          className="hover:r-6 transition-all"
        />
      )}
      {node.type !== 'action' && (
        <circle 
          cx={nodeWidth} cy={nodeHeight / 2} r="4" 
          fill="#f59e0b" stroke="#05080f" strokeWidth="2"
          className="hover:r-6 transition-all"
          onClick={(e) => {
             // Basic Mock Edge Addition:
             // Find first action node and connect to it
             const target = strategies.nodes.find(n => n.type === 'action' && n.id !== node.id);
             if (target) {
                addEdge({
                   id: `edge-${node.id}-${target.id}`,
                   sourceId: node.id,
                   targetId: target.id
                });
             }
          }}
        />
      )}
    </g>
  );
};
