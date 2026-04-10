import React, { useRef, useEffect } from 'react';
import Globe from 'react-globe.gl';
import { useSimulationStore } from '../../store/useSimulationStore';

export const WorldMap: React.FC = () => {
  const globeRef = useRef<any>();
  const { locations, routes } = useSimulationStore();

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
        pointLabel={(d: any) => `<div style="background: rgba(15, 23, 42, 0.8); padding: 8px; border-radius: 4px; border: 1px solid rgba(148, 163, 184, 0.2); font-family: sans-serif; font-size: 12px;"><b>${d.name}</b><br/>Status: ${d.status.toUpperCase()}</div>`}
        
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
      />
    </div>
  );
};
