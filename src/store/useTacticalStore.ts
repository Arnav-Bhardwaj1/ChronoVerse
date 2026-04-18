import { create } from 'zustand';
import { useSimulationStore } from './useSimulationStore';

export type UnitType = 'INTERCEPTOR' | 'GUARDIAN' | 'STABILIZER' | 'DRONE';
export type UnitStatus = 'IDLE' | 'DEPLOYED' | 'RECHARGING' | 'DAMAGED';

export interface TacticalUnit {
  id: string;
  name: string;
  type: UnitType;
  status: UnitStatus;
  locationId: string | null;
  energy: number; // 0 to 100
  level: number;
  xp: number;
  specialization: string;
}

export interface UnitBlueprint {
  type: UnitType;
  name: string;
  baseCost: number;
  description: string;
  capabilities: string[];
}

export const UNIT_BLUEPRINTS: UnitBlueprint[] = [
  {
    type: 'INTERCEPTOR',
    name: 'Aegis Interceptor',
    baseCost: 250000,
    description: 'High-speed response unit designed to neutralize port strikes and logistical blocks.',
    capabilities: ['Swift Resolution', 'Conflict De-escalation']
  },
  {
    type: 'GUARDIAN',
    name: 'Sentinel Guardian',
    baseCost: 400000,
    description: 'Heavy defense unit specialized in protecting physical infrastructure from weather and geopolitical threats.',
    capabilities: ['Structural Reinforcement', 'Bypass Routing']
  },
  {
    type: 'STABILIZER',
    name: 'Market Stabilizer',
    baseCost: 350000,
    description: 'Financial unit that injects liquidity and maintains order during economic volatility.',
    capabilities: ['Treasury Protection', 'Inflation Mitigation']
  },
  {
    type: 'DRONE',
    name: 'Ghost Drone',
    baseCost: 150000,
    description: 'Autonomous swarm drones for real-time surveillance and cyber-breach mitigation.',
    capabilities: ['Stealth Analysis', 'Firewall Reinforcement']
  }
];

interface TacticalState {
  units: TacticalUnit[];
  isTacticalLoopActive: boolean;
  selectedUnitId: string | null;
  missionLogs: { id: string; timestamp: Date; unitId: string; message: string; type: 'info' | 'success' | 'warning' }[];
  
  // Actions
  addUnit: (blueprint: UnitBlueprint) => void;
  deployUnit: (unitId: string, locationId: string) => void;
  recallUnit: (unitId: string) => void;
  upgradeUnit: (unitId: string) => void;
  setSelectedUnit: (id: string | null) => void;
  updateTacticalLoop: () => void;
  clearLogs: () => void;
}

export const useTacticalStore = create<TacticalState>((set, get) => ({
  units: [],
  isTacticalLoopActive: true,
  selectedUnitId: null,
  missionLogs: [],

  addUnit: (blueprint) => set((state) => {
    const simStore = useSimulationStore.getState();
    if (simStore.treasury < blueprint.baseCost) return state;

    // Deduct from treasury
    useSimulationStore.setState({ treasury: simStore.treasury - blueprint.baseCost });

    const newUnit: TacticalUnit = {
      id: `unit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: `${blueprint.name} #${state.units.length + 1}`,
      type: blueprint.type,
      status: 'IDLE',
      locationId: null,
      energy: 100,
      level: 1,
      xp: 0,
      specialization: blueprint.capabilities[0]
    };

    return {
      units: [...state.units, newUnit],
      missionLogs: [{
        id: `mlog-${Date.now()}`,
        timestamp: new Date(),
        unitId: newUnit.id,
        message: `New Unit Commissioned: ${newUnit.name}`,
        type: 'info'
      }, ...state.missionLogs].slice(0, 50)
    };
  }),

  deployUnit: (unitId, locationId) => set((state) => {
    const unit = state.units.find(u => u.id === unitId);
    if (!unit || unit.energy < 20) return state;

    const updatedUnits = state.units.map(u => 
      u.id === unitId ? { ...u, status: 'DEPLOYED' as UnitStatus, locationId } : u
    );

    return {
      units: updatedUnits,
      missionLogs: [{
        id: `mlog-${Date.now()}`,
        timestamp: new Date(),
        unitId,
        message: `Deployment initiated to location: ${locationId}`,
        type: 'info'
      }, ...state.missionLogs].slice(0, 50)
    };
  }),

  recallUnit: (unitId) => set((state) => ({
    units: state.units.map(u => 
      u.id === unitId ? { ...u, status: 'IDLE' as UnitStatus, locationId: null } : u
    ),
    missionLogs: [{
        id: `mlog-${Date.now()}`,
        timestamp: new Date(),
        unitId,
        message: `Unit recalled to base. Entering maintenance mode.`,
        type: 'info'
      }, ...state.missionLogs].slice(0, 50)
  })),

  upgradeUnit: (unitId) => set((state) => {
    const unit = state.units.find(u => u.id === unitId);
    if (!unit) return state;

    const upgradeCost = unit.level * 100000;
    const simStore = useSimulationStore.getState();
    if (simStore.treasury < upgradeCost) return state;

    useSimulationStore.setState({ treasury: simStore.treasury - upgradeCost });

    return {
      units: state.units.map(u => 
        u.id === unitId ? { ...u, level: u.level + 1, energy: 100 } : u
      ),
      missionLogs: [{
        id: `mlog-${Date.now()}`,
        timestamp: new Date(),
        unitId,
        message: `Unit upgraded to Level ${unit.level + 1}. Systems optimized.`,
        type: 'success'
      }, ...state.missionLogs].slice(0, 50)
    };
  }),

  setSelectedUnit: (id) => set({ selectedUnitId: id }),

  updateTacticalLoop: () => set((state) => {
    const simStore = useSimulationStore.getState();
    const activeEvents = simStore.events.filter(e => e.status === 'active');
    const newLogs: any[] = [];
    let severityReductions: Record<string, number> = {};

    const updatedUnits = state.units.map(unit => {
      let energyBurn = 0.5;
      let xpGain = 0;
      let status = unit.status;
      let locationId = unit.locationId;

      if (status === 'DEPLOYED' && locationId) {
        energyBurn = 2;
        // Check if unit is at an affected location
        const impactEvents = activeEvents.filter(e => e.affectedLocationIds.includes(locationId!));
        
        if (impactEvents.length > 0) {
          energyBurn = 5;
          xpGain = 10;
          
          impactEvents.forEach(evt => {
            severityReductions[evt.id] = (severityReductions[evt.id] || 0) + (unit.level * 0.5);
            newLogs.push({
              id: `mlog-${Date.now()}-${Math.random()}`,
              timestamp: new Date(),
              unitId: unit.id,
              message: `Intervening in ${evt.title}. Mitigation active.`,
              type: 'success'
            });
          });
        }
      }

      const newEnergy = Math.max(0, unit.energy - energyBurn);
      if (newEnergy === 0 && status === 'DEPLOYED') {
        status = 'IDLE';
        locationId = null;
        newLogs.push({
          id: `mlog-${Date.now()}-${Math.random()}`,
          timestamp: new Date(),
          unitId: unit.id,
          message: `URGENT: Unit energy depleted. Forced recall initiated.`,
          type: 'warning'
        });
      }

      return {
        ...unit,
        energy: newEnergy,
        xp: unit.xp + xpGain,
        status,
        locationId,
        level: unit.xp + xpGain >= 100 ? unit.level + 1 : unit.level,
        xp: (unit.xp + xpGain) >= 100 ? 0 : unit.xp + xpGain
      };
    });

    // Apply severity reductions to simulation events (clunky but works for this demo)
    // In a real app we'd have a more robust mechanism
    if (Object.keys(severityReductions).length > 0) {
        const currentEvents = simStore.events;
        const updatedEvents = currentEvents.map(e => {
            if (severityReductions[e.id]) {
                const newSeverity = Math.max(1, e.severity - (severityReductions[e.id] / 5));
                if (newSeverity <= 1 && e.status === 'active') {
                    // Auto-resolve if severity drops too low? 
                    // Let's just make it very low for now.
                }
                return { ...e, severity: newSeverity };
            }
            return e;
        });
        useSimulationStore.setState({ events: updatedEvents });
    }

    return {
      units: updatedUnits,
      missionLogs: [...newLogs, ...state.missionLogs].slice(0, 50)
    };
  }),

  clearLogs: () => set({ missionLogs: [] })
}));
