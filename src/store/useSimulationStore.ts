import { create } from 'zustand';

export type EventStatus = 'active' | 'resolved';
export type EventType = 'weather' | 'geopolitical' | 'port_strike' | 'economic';
export type ViewMode = 'live_map' | 'war_room' | 'sentinel_hq' | 'sentinel_analysis' | 'digital_twin' | 'aether_command';

export interface Location {
  id: string;
  name: string;
  lat: number;
  lng: number;
  type: 'factory' | 'port' | 'warehouse' | 'retail';
  status: 'normal' | 'warning' | 'critical';
}

export interface Route {
  id: string;
  sourceId: string;
  targetId: string;
  status: 'normal' | 'delayed' | 'severed';
  volume: number; // 0 to 1
}

export interface DisruptionEvent {
  id: string;
  title: string;
  type: EventType;
  description: string;
  affectedLocationIds: string[];
  affectedRouteIds: string[];
  status: EventStatus;
  timestamp: Date;
  severity: number; // 1 to 5
}

// Resilience Engine Types
export type NodeType = 'trigger' | 'action' | 'condition';

export interface StrategyNode {
  id: string;
  type: NodeType;
  label: string;
  x: number;
  y: number;
  config: {
    eventType?: EventType;
    severityThreshold?: number;
    action?: 'reroute' | 'buffer' | 'capacity_boost' | 'shutdown';
    targetId?: string; // Location or Route ID
    impact?: number; // Cost or Benefit
  };
}

export interface StrategyEdge {
  id: string;
  sourceId: string;
  targetId: string;
}

export interface ExecutionLog {
  id: string;
  timestamp: Date;
  nodeId: string;
  message: string;
  cost: number;
}

export interface SimulationSnapshot {
  timestamp: Date;
  locations: Location[];
  routes: Route[];
  events: DisruptionEvent[];
  globalRiskScore: number;
  treasury: number;
  executionLogs: ExecutionLog[];
}

export interface ForecastModel {
  meanRisk: number;
  worstCaseRisk: number;
  bestCaseRisk: number;
  insolvencyProbability: number; // 0 to 1
  timeHorizonDays: number;
}

interface SimulationState {
  locations: Location[];
  routes: Route[];
  events: DisruptionEvent[];
  viewMode: ViewMode;
  timeMultiplier: number;
  globalRiskScore: number;
  
  // Resilience Engine State
  strategies: {
    nodes: StrategyNode[];
    edges: StrategyEdge[];
  };
  treasury: number;
  executionLogs: ExecutionLog[];
  isAutoResponseActive: boolean;

  // Chrono-Oracle & Chaos state
  history: SimulationSnapshot[];
  chaosMode: {
    isActive: boolean;
    activeAnomalies: string[]; // 'solar_flare', 'cyber_breach', 'inflation'
  };
  forecast: ForecastModel | null;

  // Actions
  addEvent: (event: Omit<DisruptionEvent, 'id' | 'timestamp' | 'status'>) => void;
  resolveEvent: (id: string) => void;
  setViewMode: (mode: ViewMode) => void;
  setTimeMultiplier: (multiplier: number) => void;
  
  // Strategy Actions
  addNode: (node: StrategyNode) => void;
  updateNode: (id: string, updates: Partial<StrategyNode>) => void;
  removeNode: (id: string) => void;
  addEdge: (edge: StrategyEdge) => void;
  removeEdge: (id: string) => void;
  toggleAutoResponse: () => void;
  runStrategyIteration: () => void;

  // Chrono-Oracle & Chaos Actions
  takeSnapshot: () => void;
  jumpToTimeline: (index: number) => void;
  triggerBlackSwan: (type: 'solar_flare' | 'cyber_breach' | 'inflation') => void;
  toggleChaosMode: () => void;
  runMonteCarlo: () => void;
}

const initialLocations: Location[] = [
  { id: 'loc-1', name: 'Shanghai Port', lat: 31.2304, lng: 121.4737, type: 'port', status: 'normal' },
  { id: 'loc-2', name: 'Rotterdam Port', lat: 51.9225, lng: 4.47917, type: 'port', status: 'normal' },
  { id: 'loc-3', name: 'Los Angeles Port', lat: 34.0522, lng: -118.2437, type: 'port', status: 'normal' },
  { id: 'loc-4', name: 'Berlin Mfg', lat: 52.52, lng: 13.4050, type: 'factory', status: 'normal' },
  { id: 'loc-5', name: 'Texas Refinery', lat: 29.7604, lng: -95.3698, type: 'factory', status: 'normal' },
  { id: 'loc-6', name: 'Tokyo Distribution', lat: 35.6762, lng: 139.6503, type: 'warehouse', status: 'normal' }
];

const initialRoutes: Route[] = [
  { id: 'rt-1', sourceId: 'loc-1', targetId: 'loc-3', status: 'normal', volume: 0.9 }, // Shanghai -> LA
  { id: 'rt-2', sourceId: 'loc-1', targetId: 'loc-2', status: 'normal', volume: 0.7 }, // Shanghai -> Rotterdam
  { id: 'rt-3', sourceId: 'loc-2', targetId: 'loc-4', status: 'normal', volume: 0.6 }, // Rotterdam -> Berlin
  { id: 'rt-4', sourceId: 'loc-3', targetId: 'loc-5', status: 'normal', volume: 0.5 }, // LA -> Texas
  { id: 'rt-5', sourceId: 'loc-6', targetId: 'loc-1', status: 'normal', volume: 0.4 }, // Tokyo -> Shanghai
  { id: 'rt-6', sourceId: 'loc-6', targetId: 'loc-3', status: 'normal', volume: 0.8 }, // Tokyo -> LA
];

export const useSimulationStore = create<SimulationState>((set, get) => ({
  locations: initialLocations,
  routes: initialRoutes,
  events: [],
  viewMode: 'live_map',
  timeMultiplier: 1,
  globalRiskScore: 12,

  // Initial Resilience State
  strategies: {
    nodes: [],
    edges: []
  },
  treasury: 1000000, // $1M starting budget
  executionLogs: [],
  isAutoResponseActive: false,

  // Chrono-Oracle & Chaos State
  history: [],
  chaosMode: {
    isActive: false,
    activeAnomalies: []
  },
  forecast: null,

  addEvent: (eventData) => set((state) => {
    const newEvent: DisruptionEvent = {
        ...eventData,
        id: `evt-${Date.now()}`,
        timestamp: new Date(),
        status: 'active'
    };

    // Update affected locations
    const updatedLocations = state.locations.map(loc => {
      if (newEvent.affectedLocationIds.includes(loc.id)) {
        return { ...loc, status: newEvent.severity >= 4 ? 'critical' : 'warning' as any };
      }
      return loc;
    });

    // Update affected routes
    const updatedRoutes = state.routes.map(rt => {
      if (newEvent.affectedRouteIds.includes(rt.id)) {
        return { ...rt, status: newEvent.severity >= 4 ? 'severed' : 'delayed' as any };
      }
      return rt;
    });

    return {
      events: [newEvent, ...state.events],
      locations: updatedLocations,
      routes: updatedRoutes,
      globalRiskScore: Math.min(100, state.globalRiskScore + (newEvent.severity * 5))
    };
  }),

  resolveEvent: (id) => set((state) => {
    const event = state.events.find(e => e.id === id);
    if (!event) return state;

    const updatedEvents = state.events.map(e => 
      e.id === id ? { ...e, status: 'resolved' as any } : e
    );

    const activeEvents = updatedEvents.filter(e => e.status === 'active');
    const activeLocs = new Set(activeEvents.flatMap(e => e.affectedLocationIds));
    const activeRts = new Set(activeEvents.flatMap(e => e.affectedRouteIds));

    const updatedLocations = state.locations.map(loc => ({
      ...loc,
      status: activeLocs.has(loc.id) ? 'warning' as any : 'normal' as any
    }));

    const updatedRoutes = state.routes.map(rt => ({
      ...rt,
      status: activeRts.has(rt.id) ? 'delayed' as any : 'normal' as any
    }));

    return {
      events: updatedEvents,
      locations: updatedLocations,
      routes: updatedRoutes,
      globalRiskScore: Math.max(0, state.globalRiskScore - (event.severity * 5))
    };
  }),

  setViewMode: (viewMode) => set({ viewMode }),
  setTimeMultiplier: (timeMultiplier) => set({ timeMultiplier }),

  // Resilience Engine Actions
  addNode: (node) => set((state) => ({
    strategies: { ...state.strategies, nodes: [...state.strategies.nodes, node] }
  })),

  updateNode: (id, updates) => set((state) => ({
    strategies: {
      ...state.strategies,
      nodes: state.strategies.nodes.map(n => n.id === id ? { ...n, ...updates } : n)
    }
  })),

  removeNode: (id) => set((state) => ({
    strategies: {
      nodes: state.strategies.nodes.filter(n => n.id !== id),
      edges: state.strategies.edges.filter(e => e.sourceId !== id && e.targetId !== id)
    }
  })),

  addEdge: (edge) => set((state) => ({
    strategies: { ...state.strategies, edges: [...state.strategies.edges, edge] }
  })),

  removeEdge: (id) => set((state) => ({
    strategies: { ...state.strategies, edges: state.strategies.edges.filter(e => e.id !== id) }
  })),

  toggleAutoResponse: () => set((state) => ({ isAutoResponseActive: !state.isAutoResponseActive })),

  runStrategyIteration: () => set((state) => {
    if (!state.isAutoResponseActive || state.events.length === 0) return state;

    const activeEvents = state.events.filter(e => e.status === 'active');
    const newLogs: ExecutionLog[] = [];
    let budgetImpact = 0;
    let riskReduction = 0;

    // Simple evaluation engine:
    // For each active event, check if any 'trigger' node matches
    activeEvents.forEach(event => {
       const matchingTriggers = state.strategies.nodes.filter(n => 
         n.type === 'trigger' && 
         n.config.eventType === event.type && 
         event.severity >= (n.config.severityThreshold || 0)
       );

       matchingTriggers.forEach(trigger => {
         // Find connected actions
         const connectedEdges = state.strategies.edges.filter(e => e.sourceId === trigger.id);
         connectedEdges.forEach(edge => {
           const actionNode = state.strategies.nodes.find(n => n.id === edge.targetId && n.type === 'action');
           if (actionNode) {
             const cost = 50000 * (event.severity / 2); // Mock cost
             if (state.treasury >= cost) {
                budgetImpact += cost;
                riskReduction += 2; // Fixed reduction per action for now
                newLogs.push({
                  id: `log-${Date.now()}-${Math.random()}`,
                  timestamp: new Date(),
                  nodeId: actionNode.id,
                  message: `Auto-Response: Executing ${actionNode.label} for ${event.title}`,
                  cost
                });
             }
           }
         });
       });
    });

    if (newLogs.length === 0) return state;

    return {
      treasury: state.treasury - budgetImpact,
      globalRiskScore: Math.max(0, state.globalRiskScore - riskReduction),
      executionLogs: [...newLogs, ...state.executionLogs].slice(0, 50)
    };
  }),

  takeSnapshot: () => set((state) => ({
    history: [...state.history, {
        timestamp: new Date(),
        locations: JSON.parse(JSON.stringify(state.locations)),
        routes: JSON.parse(JSON.stringify(state.routes)),
        events: JSON.parse(JSON.stringify(state.events)),
        globalRiskScore: state.globalRiskScore,
        treasury: state.treasury,
        executionLogs: JSON.parse(JSON.stringify(state.executionLogs))
    }].slice(-20) // Keep last 20 snapshots
  })),

  jumpToTimeline: (index) => set((state) => {
    const snapshot = state.history[index];
    if (!snapshot) return state;

    return {
        locations: snapshot.locations,
        routes: snapshot.routes,
        events: snapshot.events,
        globalRiskScore: snapshot.globalRiskScore,
        treasury: snapshot.treasury,
        executionLogs: snapshot.executionLogs,
        history: state.history.slice(0, index + 1) // Rewind history too
    };
  }),

  triggerBlackSwan: (type) => set((state) => {
    const anomalies = [...state.chaosMode.activeAnomalies];
    if (!anomalies.includes(type)) anomalies.push(type);

    let extraRisk = 0;
    
    if (type === 'solar_flare') {
        extraRisk = 30;
    } else if (type === 'cyber_breach') {
        extraRisk = 15;
    } else if (type === 'inflation') {
        // Handled in simulation loop logic if we were to hit it there
    }

    return {
        chaosMode: { ...state.chaosMode, isActive: true, activeAnomalies: anomalies },
        globalRiskScore: Math.min(100, state.globalRiskScore + extraRisk)
    };
  }),

  toggleChaosMode: () => set((state) => ({
    chaosMode: { ...state.chaosMode, isActive: !state.chaosMode.isActive }
  })),

  runMonteCarlo: () => set((state) => {
    // Generate 50 hypothetical future paths
    const paths = 50;
    const horizon = 30; // 30 "ticks" forward
    const results: number[] = [];
    let insolvencyHits = 0;

    for (let p = 0; p < paths; p++) {
        let pathRisk = state.globalRiskScore;
        let pathTreasury = state.treasury;
        
        for (let t = 0; t < horizon; t++) {
            // Random events
            if (Math.random() > 0.8) pathRisk += Math.random() * 10;
            // Strategy mitigation (approximate)
            if (state.isAutoResponseActive) {
                const cost = 20000;
                if (pathTreasury >= cost) {
                    pathTreasury -= cost;
                    pathRisk -= 2;
                }
            }
            // Baseline decay/increase
            pathRisk += (pathRisk * 0.05); 
            if (pathTreasury <= 0) {
                insolvencyHits++;
                break;
            }
        }
        results.push(Math.max(0, pathRisk));
    }

    const mean = results.reduce((a, b) => a + b, 0) / paths;
    const sorted = [...results].sort((a, b) => a - b);

    return {
        forecast: {
            meanRisk: mean,
            worstCaseRisk: sorted[paths - 1],
            bestCaseRisk: sorted[0],
            insolvencyProbability: insolvencyHits / paths,
            timeHorizonDays: horizon
        }
    };
  })
}));
