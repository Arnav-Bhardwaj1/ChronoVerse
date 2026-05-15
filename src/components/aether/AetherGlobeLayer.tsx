import React, { useRef, useEffect, useMemo } from 'react';
import Globe from 'react-globe.gl';
import { useAetherStore, Vessel } from '../../store/useAetherStore';
import { useSimulationStore } from '../../store/useSimulationStore';

export const AetherGlobeLayer: React.FC = () => {
  const globeRef = useRef<any>();
  const { vessels, selectedVesselId, selectVessel } = useAetherStore();
  const { locations, routes } = useSimulationStore();

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = false;
      globeRef.current.pointOfView({ lat: 20, lng: 0, altitude: 2.2 }, 1000);
    }
  }, []);

  // Update camera when a vessel is selected
  useEffect(() => {
    if (selectedVesselId && globeRef.current) {
        const vessel = vessels.find(v => v.id === selectedVesselId);
        if (vessel) {
            globeRef.current.pointOfView({ 
                lat: vessel.currentLat, 
                lng: vessel.currentLng, 
                altitude: 1.2 
            }, 1000);
        }
    }
  }, [selectedVesselId, vessels]);

  const mapRoutes = useMemo(() => {
    return routes.map(rt => {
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
  }, [routes, locations]);

  const getVesselColor = (vessel: Vessel) => {
    if (vessel.status === 'EMERGENCY') return '#ef4444';
    if (vessel.status === 'REROUTING') return '#f59e0b';
    if (selectedVesselId === vessel.id) return '#60a5fa';
    return '#10b981';
  };

  const getVesselSize = (vessel: Vessel) => {
    if (selectedVesselId === vessel.id) return 0.8;
    return 0.4;
  };

  return (
    <div className="w-full h-full globe-overlay-container">
      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        
        // Hubs (Locations)
        pointsData={locations}
        pointLat="lat"
        pointLng="lng"
        pointColor={() => 'rgba(255, 255, 255, 0.2)'}
        pointRadius={0.2}
        pointsMerge={true}

        // Active Routes Arcs
        arcsData={mapRoutes}
        arcStartLat="startLat"
        arcStartLng="startLng"
        arcEndLat="endLat"
        arcEndLng="endLng"
        arcColor={(d: any) => d.status === 'severed' ? '#ef4444' : 'rgba(96, 165, 250, 0.1)'}
        arcDashLength={0.4}
        arcDashGap={4}
        arcDashAnimateTime={0}
        arcStroke={0.1}

        // Vessels Layer (Custom Points)
        customLayerData={vessels}
        customThreeObject={(d: any) => {
            // Using a simple Three.js object for vessels
            const THREE = (window as any).THREE;
            if (!THREE) return null;

            const color = getVesselColor(d);
            const size = getVesselSize(d);
            
            const geometry = new THREE.SphereGeometry(size, 8, 8);
            const material = new THREE.MeshPhongMaterial({ 
                color,
                emissive: color,
                emissiveIntensity: 0.5,
                transparent: true,
                opacity: 0.9
            });
            return new THREE.Mesh(geometry, material);
        }}
        customThreeObjectUpdate={(obj: any, d: any) => {
            Object.assign(obj.position, globeRef.current.getCoords(d.currentLat, d.currentLng));
        }}
        onCustomLayerClick={(d: any) => selectVessel(d.id)}
        
        // Rings for active events
        ringsData={locations.filter(l => l.status !== 'normal')}
        ringLat="lat"
        ringLng="lng"
        ringColor={(d: any) => d.status === 'critical' ? '#ef4444' : '#f59e0b'}
        ringMaxRadius={2}
        ringPropagationSpeed={1}
        ringRepeatPeriod={1000}
      />
    </div>
  );
};
