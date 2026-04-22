import { create } from 'zustand';
import { useSimulationStore, SimulationSnapshot, Location, Route, DisruptionEvent } from './useSimulationStore';

export interface RegionalFlux {
  locationId: string;
  fluxValue: number; // 0 to 100
  logisticalStability: number; // 0 to 1
  economicHealth: number; // 0 to 1
  rippleFactor: number; // How much it affects neighbors
}

export interface MacroIndices {
  consumerSentiment: number;
  inflationPulse: number;
  globalTradeVelocity: number;
  systemResilience: number;
}

export interface ScenarioNode {
  id: string;
  parentId: string | null;
  timestamp: Date;
  label: string;
  snapshot: SimulationSnapshot;
  children: string[];
}

interface DigitalTwinState {
  // Real-time Flux
  regionalFlux: Record<string, RegionalFlux>;
  macroIndices: MacroIndices;
  
  // Scenario Management
  scenarios: Record<string, ScenarioNode>;
  activeScenarioId: string | null;
  historyRootId: string | null;

  // Analysis State
  isAnalyzing: boolean;
  predictionHorizon: number; // ticks
  
  // Actions
  initializeFlux: (locations: Location[]) => void;
  updateFlux: (locations: Location[], routes: Route[], events: DisruptionEvent[]) => void;
  updateMacroState: (riskScore: number) => void;
  
  // Scenario Actions
  createScenarioBranch: (label: string) => void;
  jumpToScenario: (id: string) => void;
  deleteScenario: (id: string) => void;
  
  // Advanced Simulation
  runDeepAnalysis: () => Promise<void>;
  setPredictionHorizon: (horizon: number) => void;
}

export const useDigitalTwinStore = create<DigitalTwinState>((set, get) => ({
  regionalFlux: {},
  macroIndices: {
    consumerSentiment: 85,
    inflationPulse: 2.4,
    globalTradeVelocity: 0.92,
    systemResilience: 0.88,
  },
  scenarios: {},
  activeScenarioId: null,
  historyRootId: null,
  isAnalyzing: false,
  predictionHorizon: 30,

  initializeFlux: (locations) => {
    const initialFlux: Record<string, RegionalFlux> = {};
    locations.forEach(loc => {
      initialFlux[loc.id] = {
        locationId: loc.id,
        fluxValue: 100,
        logisticalStability: 1.0,
        economicHealth: 1.0,
        rippleFactor: loc.type === 'port' ? 0.8 : 0.4
      };
    });
    set({ regionalFlux: initialFlux });
  },

  updateFlux: (locations, routes, events) => set((state) => {
    const newFlux = { ...state.regionalFlux };
    const activeEvents = events.filter(e => e.status === 'active');

    // 1. Calculate Base Impact from Events
    locations.forEach(loc => {
      if (!newFlux[loc.id]) {
        newFlux[loc.id] = { 
            locationId: loc.id, fluxValue: 100, logisticalStability: 1, economicHealth: 1, 
            rippleFactor: loc.type === 'port' ? 0.8 : 0.4 
        };
      }

      const affectingEvents = activeEvents.filter(e => e.affectedLocationIds.includes(loc.id));
      const eventImpact = affectingEvents.reduce((acc, e) => acc + (e.severity * 0.15), 0);
      
      // Decay stability
      let targetStability = 1.0 - eventImpact;
      newFlux[loc.id].logisticalStability = Math.max(0, newFlux[loc.id].logisticalStability * 0.95 + targetStability * 0.05);
      
      // Economic health follows stability but slower
      newFlux[loc.id].economicHealth = Math.max(0.1, newFlux[loc.id].economicHealth * 0.98 + newFlux[loc.id].logisticalStability * 0.02);
    });

    // 2. Propagate Ripples through Routes
    routes.forEach(route => {
      const sourceFlux = newFlux[route.sourceId];
      const targetFlux = newFlux[route.targetId];
      if (!sourceFlux || !targetFlux) return;

      // If source is unstable, it ripples to target based on volume
      if (sourceFlux.logisticalStability < 0.8) {
        const impact = (1.0 - sourceFlux.logisticalStability) * route.volume * sourceFlux.rippleFactor * 0.1;
        targetFlux.logisticalStability = Math.max(0, targetFlux.logisticalStability - impact);
      }
    });

    // 3. Final Flux Calculation
    locations.forEach(loc => {
      const f = newFlux[loc.id];
      f.fluxValue = (f.logisticalStability * 0.6 + f.economicHealth * 0.4) * 100;
    });

    return { regionalFlux: newFlux };
  }),

  updateMacroState: (riskScore) => set((state) => {
    // Risk score 0-100. High risk = bad macro.
    const riskFactor = riskScore / 100;
    
    return {
      macroIndices: {
        consumerSentiment: Math.max(20, 95 - (riskFactor * 60) + (Math.random() * 4 - 2)),
        inflationPulse: Math.min(15, 2.0 + (riskFactor * 8) + (Math.random() * 0.4 - 0.2)),
        globalTradeVelocity: Math.max(0.3, 0.98 - (riskFactor * 0.5)),
        systemResilience: Math.max(0.1, 0.92 - (riskFactor * 0.4))
      }
    };
  }),

  createScenarioBranch: (label) => set((state) => {
    const mainStore = useSimulationStore.getState();
    
    // Create a deep copy of current simulation state as snapshot
    const snapshot: SimulationSnapshot = {
        timestamp: new Date(),
        locations: JSON.parse(JSON.stringify(mainStore.locations)),
        routes: JSON.parse(JSON.stringify(mainStore.routes)),
        events: JSON.parse(JSON.stringify(mainStore.events)),
        globalRiskScore: mainStore.globalRiskScore,
        treasury: mainStore.treasury,
        executionLogs: JSON.parse(JSON.stringify(mainStore.executionLogs))
    };

    const id = `scenario-${Date.now()}`;
    const newNode: ScenarioNode = {
      id,
      parentId: state.activeScenarioId,
      timestamp: new Date(),
      label,
      snapshot,
      children: []
    };

    const newScenarios = { ...state.scenarios, [id]: newNode };
    
    // Update parent's children
    if (state.activeScenarioId && newScenarios[state.activeScenarioId]) {
      newScenarios[state.activeScenarioId].children.push(id);
    }

    return {
      scenarios: newScenarios,
      activeScenarioId: id,
      historyRootId: state.historyRootId || id
    };
  }),

  jumpToScenario: (id) => set((state) => {
    const scenario = state.scenarios[id];
    if (!scenario) return state;

    const mainStore = useSimulationStore.getState();
    
    // Restore main simulation state
    useSimulationStore.setState({
      locations: JSON.parse(JSON.stringify(scenario.snapshot.locations)),
      routes: JSON.parse(JSON.stringify(scenario.snapshot.routes)),
      events: JSON.parse(JSON.stringify(scenario.snapshot.events)),
      globalRiskScore: scenario.snapshot.globalRiskScore,
      treasury: scenario.snapshot.treasury,
      executionLogs: JSON.parse(JSON.stringify(scenario.snapshot.executionLogs))
    });

    return { activeScenarioId: id };
  }),

  deleteScenario: (id) => set((state) => {
    const newScenarios = { ...state.scenarios };
    delete newScenarios[id];
    // We should ideally clean up children recursively but for now keep it simple
    return { scenarios: newScenarios };
  }),

  runDeepAnalysis: async () => {
    set({ isAnalyzing: true });
    // Simulate complex calculation depth
    await new Promise(resolve => setTimeout(resolve, 2000));
    set({ isAnalyzing: false });
  },

  setPredictionHorizon: (predictionHorizon) => set({ predictionHorizon })
}));
