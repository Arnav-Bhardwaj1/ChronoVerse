import React, { useRef, useEffect, useMemo } from 'react';
import Globe from 'react-globe.gl';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useTacticalStore } from '../../store/useTacticalStore';
import { TacticalUnitIcon } from './TacticalUnitIcon';

export const WorldMap: React.FC = () => {
  const globeRef = useRef<any>();
  const { locations, routes } = useSimulationStore();
  const { units } = useTacticalStore();

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 0.5;
      globeRef.current.pointOfView({ lat: 30, lng: 0, altitude: 2 }, 2000);
    }
  }, []);

  const getMarkerColor = (status: string) => {
    switch (status) {
      case 'critical': return '#ef4444'; // Red
      case 'warning': return '#f59e0b'; // Amber
      default: return '#3b82f6'; // Blue
    }
  };

  const getArcColor = (status: string) => {
    switch (status) {
      case 'severed': return ['#ef4444', '#ef4444'];
      case 'delayed': return ['#f59e0b', '#f59e0b'];
      default: return ['rgba(59, 130, 246, 0.2)', 'rgba(59, 130, 246, 0.6)'];
    }
  };

  const mapRoutes = routes.map(rt => {
    const src = locations.find(l => l.id === rt.sourceId);
    const tgt = locations.find(l => l.id === rt.targetId);
    if (!src || !tgt) return null;
    return {
      ...rt,
      startLat: src.lat,
      startLng: src.lng,
      endLat: tgt.lat,
      endLng: tgt.lng
    };
  }).filter(Boolean);

  // Filter deployed units and attach coordinates
  const deployedUnits = useMemo(() => {
    return units
      .filter(u => u.status === 'DEPLOYED' && u.locationId)
      .map(u => {
        const loc = locations.find(l => l.id === u.locationId);
        return {
          ...u,
          lat: (loc?.lat || 0) + 2, // Offset slightly so it doesn't overlap perfectly with location dot
          lng: (loc?.lng || 0) + 2
        };
      });
  }, [units, locations]);

  return (
    <div className="w-full h-full" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        
        // Marker configuration
        pointsData={locations}
        pointLat="lat"
        pointLng="lng"
        pointColor={(d: any) => getMarkerColor(d.status)}
        pointAltitude={0.01}
        pointRadius={(d: any) => d.status === 'normal' ? 0.3 : 0.6}
        pointsMerge={false}
        pointLabel={(d: any) => `<div style="background: rgba(15, 23, 42, 0.9); padding: 12px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.2); font-family: sans-serif; box-shadow: 0 10px 25px rgba(0,0,0,0.5);"><b style="color: #fff; font-size: 14px;">${d.name}</b><br/><div style="margin-top: 4px; color: #94a3b8; font-size: 11px; text-transform: uppercase; font-weight: 700;">Status: <span style="color: ${getMarkerColor(d.status)}">${d.status}</span></div></div>`}
        
        // Routes configuration
        arcsData={mapRoutes}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={(d: any) => getArcColor(d.status)}
        arcDashLength={0.4}
        arcDashGap={0.2}
        arcDashAnimateTime={(d: any) => d.status === 'normal' ? 2000 : 5000}
        arcStroke={(d: any) => d.status === 'severed' ? 0.2 : (d.volume * 0.8)}

        // Tactical Units Layer
        htmlElementsData={deployedUnits}
        htmlLat="lat"
        htmlLng="lng"
        htmlElement={(d: any) => {
            const el = document.createElement('div');
            // We use a container to host the react component
            // But since this is a pure DOM function, we'll just render a placeholder or better, 
            // use the actual component if we can mount it. 
            // For simplicity in this demo, I'll create a DOM element that looks like the icon.
            el.innerHTML = `<div style="transform: translate(-50%, -50%); pointer-events: auto;">
                <div style="width: 24px; height: 24px; background: rgba(5, 8, 15, 0.8); border: 1px solid #22d3ee; border-radius: 6px; display: flex; items-center; justify-content: center; color: #22d3ee; box-shadow: 0 0 15px rgba(34, 211, 238, 0.5);">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>
                </div>
            </div>`;
            return el;
        }}
      />
    </div>
  );
};
