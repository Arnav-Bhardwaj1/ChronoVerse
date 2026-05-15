import { create } from 'zustand';
import { useSimulationStore, Location, Route } from './useSimulationStore';

export type VesselType = 'CARGO_SHIP' | 'FREIGHT_PLANE' | 'LOGISTICS_DRONE' | 'GROUND_CONVOY';
export type VesselStatus = 'EN_ROUTE' | 'AT_PORT' | 'REROUTING' | 'MAINTENANCE' | 'EMERGENCY';

export interface VesselTelemetry {
  fuel: number; // 0 to 100
  health: number; // 0 to 100
  cargoLoad: number; // 0 to 100
  efficiency: number; // 0 to 1
  speed: number; // relative
}

export interface Vessel {
  id: string;
  name: string;
  type: VesselType;
  status: VesselStatus;
  sourceId: string;
  targetId: string;
  routeId: string;
  progress: number; // 0 to 1
  currentLat: number;
  currentLng: number;
  telemetry: VesselTelemetry;
  history: { lat: number; lng: number }[];
}

export interface FleetMetrics {
  totalVessels: number;
  activeDeliveries: number;
  averageEfficiency: number;
  totalFuelConsumption: number;
  operationalRisk: number;
}

interface AetherState {
  vessels: Vessel[];
  selectedVesselId: string | null;
  isAutoRerouteEnabled: boolean;
  fleetPolicy: 'SPEED' | 'EFFICIENCY' | 'SAFETY';
  metrics: FleetMetrics;
  commandLogs: { id: string; timestamp: Date; message: string; type: 'info' | 'warning' | 'error' | 'success' }[];
  
  // Actions
  initializeFleet: () => void;
  tick: () => void;
  selectVessel: (id: string | null) => void;
  toggleAutoReroute: () => void;
  setFleetPolicy: (policy: 'SPEED' | 'EFFICIENCY' | 'SAFETY') => void;
  manualReroute: (vesselId: string) => void;
  clearLogs: () => void;
  addLog: (message: string, type: 'info' | 'warning' | 'error' | 'success') => void;
}

export const useAetherStore = create<AetherState>((set, get) => ({
  vessels: [],
  selectedVesselId: null,
  isAutoRerouteEnabled: true,
  fleetPolicy: 'EFFICIENCY',
  metrics: {
    totalVessels: 0,
    activeDeliveries: 0,
    averageEfficiency: 100,
    totalFuelConsumption: 0,
    operationalRisk: 0,
  },
  commandLogs: [],

  initializeFleet: () => {
    const { locations, routes } = useSimulationStore.getState();
    if (locations.length === 0 || routes.length === 0) return;

    const vesselTypes: VesselType[] = ['CARGO_SHIP', 'FREIGHT_PLANE', 'LOGISTICS_DRONE', 'GROUND_CONVOY'];
    const newVessels: Vessel[] = [];

    // Create 40 initial vessels
    for (let i = 0; i < 40; i++) {
      const route = routes[Math.floor(Math.random() * routes.length)];
      const source = locations.find(l => l.id === route.sourceId)!;
      const type = vesselTypes[Math.floor(Math.random() * vesselTypes.length)];
      
      newVessels.push({
        id: `vsl-${i}-${Math.random().toString(36).substr(2, 5)}`,
        name: `${type.replace('_', ' ')} #${i + 101}`,
        type,
        status: 'EN_ROUTE',
        sourceId: route.sourceId,
        targetId: route.targetId,
        routeId: route.id,
        progress: Math.random(),
        currentLat: source.lat,
        currentLng: source.lng,
        telemetry: {
          fuel: 70 + Math.random() * 30,
          health: 90 + Math.random() * 10,
          cargoLoad: 40 + Math.random() * 60,
          efficiency: 0.8 + Math.random() * 0.2,
          speed: type === 'FREIGHT_PLANE' ? 0.02 : type === 'LOGISTICS_DRONE' ? 0.015 : 0.005,
        },
        history: [],
      });
    }

    set({ 
      vessels: newVessels,
      metrics: {
        ...get().metrics,
        totalVessels: 40,
        activeDeliveries: 40,
      }
    });

    get().addLog('Aether Fleet initialized. 40 autonomous units online.', 'success');
  },

  tick: () => set((state) => {
    const { locations, routes, events } = useSimulationStore.getState();
    const activeEvents = events.filter(e => e.status === 'active');
    
    let fuelBurned = 0;
    let totalEff = 0;
    const newLogs: any[] = [];

    const updatedVessels = state.vessels.map(vessel => {
      let { progress, status, sourceId, targetId, routeId, telemetry, currentLat, currentLng } = vessel;
      
      const route = routes.find(r => r.id === routeId);
      const source = locations.find(l => l.id === sourceId);
      const target = locations.find(l => l.id === targetId);

      if (!route || !source || !target) return vessel;

      // 1. Check for Disruptions
      const isRouteBlocked = route.status === 'severed';
      const isTargetBlocked = target.status === 'critical';

      if ((isRouteBlocked || isTargetBlocked) && status !== 'REROUTING' && state.isAutoRerouteEnabled) {
        // Find alternative route
        const altRoutes = routes.filter(r => r.sourceId === sourceId && r.status === 'normal' && r.id !== routeId);
        if (altRoutes.length > 0) {
          const newRoute = altRoutes[Math.floor(Math.random() * altRoutes.length)];
          routeId = newRoute.id;
          targetId = newRoute.targetId;
          status = 'REROUTING';
          newLogs.push({
            id: `alog-${Date.now()}-${vessel.id}`,
            timestamp: new Date(),
            message: `${vessel.name} detected blockage. Rerouting to ${targetId}...`,
            type: 'warning'
          });
        } else {
          status = 'EMERGENCY';
        }
      }

      // 2. Advance Progress
      if (status !== 'AT_PORT' && status !== 'MAINTENANCE' && status !== 'EMERGENCY') {
        const speedMultiplier = state.fleetPolicy === 'SPEED' ? 1.5 : state.fleetPolicy === 'SAFETY' ? 0.7 : 1.0;
        progress += telemetry.speed * speedMultiplier;
        
        // Burn fuel
        telemetry.fuel -= (0.05 * speedMultiplier);
        fuelBurned += (0.05 * speedMultiplier);

        // Degrade health slightly
        if (Math.random() > 0.99) telemetry.health -= 0.1;

        if (progress >= 1) {
          progress = 0;
          status = 'AT_PORT';
          // In a real sim we'd wait, then pick a new route. 
          // For this demo, just bounce back or pick a new target.
          const nextRoutes = routes.filter(r => r.sourceId === targetId && r.status === 'normal');
          if (nextRoutes.length > 0) {
            const next = nextRoutes[Math.floor(Math.random() * nextRoutes.length)];
            sourceId = next.sourceId;
            targetId = next.targetId;
            routeId = next.id;
            status = 'EN_ROUTE';
          }
        }
      }

      // 3. Update Coordinates (linear interpolation for simplicity)
      currentLat = source.lat + (target.lat - source.lat) * progress;
      currentLng = source.lng + (target.lng - source.lng) * progress;

      totalEff += telemetry.efficiency;

      return {
        ...vessel,
        progress,
        status,
        sourceId,
        targetId,
        routeId,
        currentLat,
        currentLng,
        telemetry: { ...telemetry, fuel: Math.max(0, telemetry.fuel) },
        history: [...vessel.history, { lat: currentLat, lng: currentLng }].slice(-10)
      };
    });

    const avgEfficiency = (totalEff / state.vessels.length) * 100;

    return {
      vessels: updatedVessels,
      metrics: {
        ...state.metrics,
        totalFuelConsumption: state.metrics.totalFuelConsumption + fuelBurned,
        averageEfficiency: isNaN(avgEfficiency) ? 100 : avgEfficiency,
        operationalRisk: (activeEvents.length * 10) + (state.vessels.filter(v => v.status === 'EMERGENCY').length * 5)
      },
      commandLogs: [...newLogs, ...state.commandLogs].slice(0, 50)
    };
  }),

  selectVessel: (id) => set({ selectedVesselId: id }),
  toggleAutoReroute: () => set((state) => ({ isAutoRerouteEnabled: !state.isAutoRerouteEnabled })),
  setFleetPolicy: (fleetPolicy) => set({ fleetPolicy }),
  
  manualReroute: (vesselId) => set((state) => {
    const vessel = state.vessels.find(v => v.id === vesselId);
    if (!vessel) return state;
    
    const { routes } = useSimulationStore.getState();
    const altRoutes = routes.filter(r => r.sourceId === vessel.sourceId && r.status === 'normal' && r.id !== vessel.routeId);
    
    if (altRoutes.length === 0) {
        get().addLog(`Manual reroute failed for ${vessel.name}: No alternative routes available.`, 'error');
        return state;
    }

    const newRoute = altRoutes[Math.floor(Math.random() * altRoutes.length)];
    
    return {
      vessels: state.vessels.map(v => v.id === vesselId ? {
        ...v,
        routeId: newRoute.id,
        targetId: newRoute.targetId,
        status: 'REROUTING',
        progress: 0 // Reset progress for manual reroute
      } : v)
    };
  }),

  clearLogs: () => set({ commandLogs: [] }),
  addLog: (message, type) => set((state) => ({
    commandLogs: [{ id: `log-${Date.now()}`, timestamp: new Date(), message, type }, ...state.commandLogs].slice(0, 50)
  }))
}));
