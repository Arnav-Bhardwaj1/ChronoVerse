import React, { useRef, useEffect, useState } from 'react';
import { useSimulationStore, Location, Route } from '../../store/useSimulationStore';
import { useDigitalTwinStore } from '../../store/useDigitalTwinStore';

interface Node extends Location {
    x: number;
    y: number;
    vx: number;
    vy: number;
}

interface Edge extends Route {
    sourceNode: Node;
    targetNode: Node;
}

export const FluxTopologyMap: React.FC = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { locations, routes } = useSimulationStore();
    const { regionalFlux } = useDigitalTwinStore();
    
    const [nodes, setNodes] = useState<Node[]>([]);
    const [hoveredNode, setHoveredNode] = useState<string | null>(null);

    // Initialize nodes with random positions
    useEffect(() => {
        const initialNodes = locations.map(loc => ({
            ...loc,
            x: Math.random() * 800 + 100,
            y: Math.random() * 600 + 100,
            vx: 0,
            vy: 0
        }));
        setNodes(initialNodes);
    }, [locations.length]);

    // Force-directed simulation loop
    useEffect(() => {
        if (nodes.length === 0) return;

        let animationFrameId: number;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const updateSimulation = () => {
            const width = canvas.width;
            const height = canvas.height;
            const k = Math.sqrt((width * height) / nodes.length);
            
            // Forces
            nodes.forEach((n1, i) => {
                // Repulsion
                nodes.forEach((n2, j) => {
                    if (i === j) return;
                    const dx = n1.x - n2.x;
                    const dy = n1.y - n2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy) || 1;
                    const force = (k * k) / distance;
                    n1.vx += (dx / distance) * force * 0.01;
                    n1.vy += (dy / distance) * force * 0.01;
                });

                // Gravity towards center
                const dx = width / 2 - n1.x;
                const dy = height / 2 - n1.y;
                n1.vx += dx * 0.005;
                n1.vy += dy * 0.005;
                
                // Attraction (Edges)
                routes.forEach(rt => {
                    if (rt.sourceId === n1.id || rt.targetId === n1.id) {
                        const otherId = rt.sourceId === n1.id ? rt.targetId : rt.sourceId;
                        const other = nodes.find(n => n.id === otherId);
                        if (other) {
                            const dx = other.x - n1.x;
                            const dy = other.y - n1.y;
                            const distance = Math.sqrt(dx * dx + dy * dy) || 1;
                            const force = (distance * distance) / k;
                            n1.vx += (dx / distance) * force * 0.01;
                            n1.vy += (dy / distance) * force * 0.01;
                        }
                    }
                });

                // Apply velocity and damping
                n1.x += n1.vx;
                n1.y += n1.vy;
                n1.vx *= 0.85;
                n1.vy *= 0.85;

                // Bounds
                n1.x = Math.max(50, Math.min(width - 50, n1.x));
                n1.y = Math.max(50, Math.min(height - 50, n1.y));
            });

            // Draw
            ctx.clearRect(0, 0, width, height);
            
            // Draw connections
            routes.forEach(rt => {
                const source = nodes.find(n => n.id === rt.sourceId);
                const target = nodes.find(n => n.id === rt.targetId);
                if (source && target) {
                    const flux = regionalFlux[source.id]?.fluxValue || 100;
                    ctx.beginPath();
                    ctx.moveTo(source.x, source.y);
                    ctx.lineTo(target.x, target.y);
                    ctx.strokeStyle = flux < 50 ? 'rgba(244, 63, 94, 0.2)' : 'rgba(56, 189, 248, 0.2)';
                    ctx.lineWidth = 1 + rt.volume * 3;
                    ctx.stroke();
                    
                    // Moving particles
                    const time = Date.now() * 0.002;
                    const progress = (time + (source.id.length % 10)) % 1;
                    const px = source.x + (target.x - source.x) * progress;
                    const py = source.y + (target.y - source.y) * progress;
                    ctx.beginPath();
                    ctx.arc(px, py, 2, 0, Math.PI * 2);
                    ctx.fillStyle = flux < 50 ? '#f43f5e' : '#38bdf8';
                    ctx.fill();
                }
            });

            // Draw nodes
            nodes.forEach(node => {
                const flux = regionalFlux[node.id] || { fluxValue: 100 };
                const isHovered = hoveredNode === node.id;
                
                // Outer glow
                const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 20);
                if (flux.fluxValue > 80) gradient.addColorStop(0, 'rgba(16, 185, 129, 0.4)');
                else if (flux.fluxValue > 50) gradient.addColorStop(0, 'rgba(245, 158, 11, 0.4)');
                else gradient.addColorStop(0, 'rgba(244, 63, 94, 0.4)');
                gradient.addColorStop(1, 'transparent');
                
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(node.x, node.y, isHovered ? 30 : 20, 0, Math.PI * 2);
                ctx.fill();

                // Core
                ctx.beginPath();
                ctx.arc(node.x, node.y, isHovered ? 8 : 6, 0, Math.PI * 2);
                ctx.fillStyle = flux.fluxValue > 80 ? '#10b981' : flux.fluxValue > 50 ? '#f59e0b' : '#f43f5e';
                ctx.fill();
                ctx.strokeStyle = '#fff';
                ctx.lineWidth = 2;
                ctx.stroke();

                // Name
                if (isHovered || flux.fluxValue < 70) {
                    ctx.font = 'bold 10px Inter, sans-serif';
                    ctx.fillStyle = '#fff';
                    ctx.textAlign = 'center';
                    ctx.fillText(node.name, node.x, node.y - 15);
                }
            });

            animationFrameId = requestAnimationFrame(updateSimulation);
        };

        updateSimulation();

        return () => cancelAnimationFrame(animationFrameId);
    }, [nodes, routes, regionalFlux, hoveredNode]);

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        let found = null;
        for (const node of nodes) {
            const dist = Math.sqrt(Math.pow(node.x - x, 2) + Math.pow(node.y - y, 2));
            if (dist < 20) {
                found = node.id;
                break;
            }
        }
        setHoveredNode(found);
    };

    return (
        <canvas 
            ref={canvasRef}
            width={1200}
            height={800}
            onMouseMove={handleMouseMove}
            className="w-full h-full cursor-crosshair"
        />
    );
};
