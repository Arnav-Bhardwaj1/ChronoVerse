import React, { useRef, useState, useEffect } from 'react';
import { useSimulationStore, StrategyNode, NodeType } from '../../store/useSimulationStore';
import { LogicNode } from './LogicNode';
import { EdgeEngine } from './EdgeEngine';

export const StrategyCanvas: React.FC<{ onSelectNode: (id: string | null) => void }> = ({ onSelectNode }) => {
  const { strategies, addNode, updateNode } = useSimulationStore();
  const canvasRef = useRef<SVGSVGElement>(null);
  
  const [isDraggingNode, setIsDraggingNode] = useState<string | null>(null);
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: 1200, h: 800 });

  const handleMouseDown = (e: React.MouseEvent) => {
    // If clicking on the canvas background, deselect
    if (e.target === canvasRef.current) {
      onSelectNode(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingNode && canvasRef.current) {
        const svg = canvasRef.current;
        const pt = svg.createSVGPoint();
        pt.x = e.clientX;
        pt.y = e.clientY;
        const cursorPoint = pt.matrixTransform(svg.getScreenCTM()?.inverse());
        
        // Snap to grid (20px)
        const snappedX = Math.round(cursorPoint.x / 20) * 20;
        const snappedY = Math.round(cursorPoint.y / 20) * 20;

        updateNode(isDraggingNode, { x: snappedX, y: snappedY });
    }
  };

  const handleMouseUp = () => {
    setIsDraggingNode(null);
  };

  const onNodeDragStart = (id: string) => {
    setIsDraggingNode(id);
    onSelectNode(id);
  };

  // Logic to handle dropping a new node from the library
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const type = e.dataTransfer.getData('nodeType') as NodeType;
    const label = e.dataTransfer.getData('nodeLabel');
    const action = e.dataTransfer.getData('nodeAction') as any;
    
    if (!type || !canvasRef.current) return;

    const pt = canvasRef.current.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const dropPoint = pt.matrixTransform(canvasRef.current.getScreenCTM()?.inverse());

    const newNode: StrategyNode = {
      id: `node-${Date.now()}`,
      type,
      label: label || 'New Node',
      x: Math.round(dropPoint.x / 20) * 20,
      y: Math.round(dropPoint.y / 20) * 20,
      config: action ? { action, severityThreshold: 2 } : { eventType: 'weather', severityThreshold: 3 }
    };
    
    addNode(newNode);
    onSelectNode(newNode.id);
  };

  return (
    <div 
        className="w-full h-full relative cursor-crosshair overflow-hidden"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
    >
      <svg
        ref={canvasRef}
        viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
        className="w-full h-full bg-transparent touch-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
      >
        {/* Pattern definitions for the grid */}
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
             <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148, 163, 184, 0.05)" strokeWidth="1"/>
          </pattern>
          <pattern id="smallGrid" width="10" height="10" patternUnits="userSpaceOnUse">
             <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(148, 163, 184, 0.02)" strokeWidth="0.5"/>
          </pattern>
          <filter id="glow">
             <feGaussianBlur stdDeviation="3.5" result="coloredBlur"/>
             <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
             </feMerge>
          </filter>
        </defs>

        <rect width="100%" height="100%" fill="url(#smallGrid)" />
        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Connection Edges */}
        <g className="edges-layer">
          {strategies.edges.map(edge => (
             <EdgeEngine 
                key={edge.id}
                edge={edge}
                nodes={strategies.nodes}
             />
          ))}
        </g>

        {/* Nodes */}
        <g className="nodes-layer">
          {strategies.nodes.map(node => (
             <LogicNode 
                key={node.id} 
                node={node} 
                onDragStart={() => onNodeDragStart(node.id)}
             />
          ))}
        </g>
      </svg>
    </div>
  );
};
