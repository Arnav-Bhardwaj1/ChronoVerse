import React from 'react';
import { StrategyEdge, StrategyNode } from '../../store/useSimulationStore';

interface EdgeEngineProps {
  edge: StrategyEdge;
  nodes: StrategyNode[];
}

export const EdgeEngine: React.FC<EdgeEngineProps> = ({ edge, nodes }) => {
  const source = nodes.find(n => n.id === edge.sourceId);
  const target = nodes.find(n => n.id === edge.targetId);

  if (!source || !target) return null;

  const nodeWidth = 180;
  const nodeHeight = 80;

  // Calculate ports
  const x1 = source.x + nodeWidth;
  const y1 = source.y + nodeHeight / 2;
  const x2 = target.x;
  const y2 = target.y + nodeHeight / 2;

  // Cubic Bezier Path
  const dx = Math.abs(x1 - x2) * 0.5;
  const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

  return (
    <g className="strategy-edge group">
      {/* Invisible thicker interaction area */}
      <path 
        d={path} 
        fill="none" 
        stroke="transparent" 
        strokeWidth="10" 
        className="cursor-pointer"
      />
      
      {/* Background Glow */}
      <path 
        d={path} 
        fill="none" 
        stroke="var(--accent-amber)" 
        strokeWidth="4" 
        opacity="0.1" 
        filter="url(#glow)"
      />

      {/* Main Path */}
      <path 
        d={path} 
        fill="none" 
        stroke="rgba(245, 158, 11, 0.4)" 
        strokeWidth="1.5" 
        strokeDasharray="5,5"
        className="animate-[dash_10s_linear_infinite]"
      />

      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
      `}</style>
    </g>
  );
};
