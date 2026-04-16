import { create } from 'zustand';
import { useSimulationStore, DisruptionEvent, EventType } from './useSimulationStore';

export interface IntelligenceSignal {
  id: string;
  source: string;
  category: 'geopolitical' | 'climate' | 'market' | 'cyber';
  headline: string;
  content: string;
  confidence: number; // 0 to 1
  impactPotential: number; // 0 to 1
  timestamp: Date;
  status: 'new' | 'processed' | 'dismissed';
}

export interface ScenarioTemplate {
  id: string;
  name: string;
  description: string;
  events: Omit<DisruptionEvent, 'id' | 'timestamp' | 'status'>[];
  difficulty: 'moderate' | 'high' | 'extreme';
}

export interface ROIStatus {
  totalInvestment: number;
  projectedLossPrevented: number;
  netGain: number;
  efficiencyRatio: number;
}

interface SentinelState {
  signals: IntelligenceSignal[];
  activePolicy: {
    budgetLimit: number;
    minROITrigger: number;
    isAutoAggressive: boolean;
  };
  scenarios: ScenarioTemplate[];
  roiHistory: ROIStatus[];
  
  // Actions
  addSignal: (signal: Omit<IntelligenceSignal, 'id' | 'timestamp' | 'status'>) => void;
  processSignal: (id: string) => void;
  updatePolicy: (updates: Partial<SentinelState['activePolicy']>) => void;
  launchScenario: (id: string) => void;
  calculateROI: () => void;
}

export const useSentinelStore = create<SentinelState>((set, get) => ({
  signals: [
    {
      id: 'sig-1',
      source: 'Global Weather Grid',
      category: 'climate',
      headline: 'Anomalous High-Pressure System over Atlantic',
      content: 'Early indicators suggest a significant shift in trade wind patterns, potentially impacting transatlantic shipping routes within 72 hours.',
      confidence: 0.85,
      impactPotential: 0.4,
      timestamp: new Date(),
      status: 'new'
    },
    {
      id: 'sig-2',
      source: 'Cyber Sentinel AI',
      category: 'cyber',
      headline: 'Unusual Port Infrastructure Traffic',
      content: 'Detection of systematic scanning of container management systems across major Asian hubs. Probability of ransomware deployment increasing.',
      confidence: 0.62,
      impactPotential: 0.9,
      timestamp: new Date(),
      status: 'new'
    }
  ],
  activePolicy: {
    budgetLimit: 500000,
    minROITrigger: 1.5, // 1.5x return on investment
    isAutoAggressive: false
  },
  scenarios: [
    {
      id: 'scn-suez',
      name: 'The Neo-Suez Blockage',
      description: 'A multi-point failure in canal management leading to a 30-day global transit freeze.',
      difficulty: 'high',
      events: [
        {
          title: 'Suez Secondary Blockage',
          type: 'port_strike',
          description: 'Sandstorm combined with mechanical failure traps ultra-large vessel.',
          affectedLocationIds: ['loc-2'],
          affectedRouteIds: ['rt-2', 'rt-3'],
          severity: 5
        }
      ]
    },
    {
      id: 'scn-cyber-storm',
      name: 'Operation Dark Horizon',
      description: 'Coordinated cyber-physical attacks on 3 major distribution hubs.',
      difficulty: 'extreme',
      events: [
        {
          title: 'Grid Failure - Shanghai',
          type: 'geopolitical',
          description: 'Substation sabotage causes rolling blackouts in port district.',
          affectedLocationIds: ['loc-1'],
          affectedRouteIds: ['rt-1'],
          severity: 4
        },
        {
          title: 'Inventory Lockup - LA',
          type: 'geopolitical',
          description: 'Ransomware hits warehouse management systems.',
          affectedLocationIds: ['loc-3'],
          affectedRouteIds: ['rt-4'],
          severity: 5
        }
      ]
    }
  ],
  roiHistory: [],

  addSignal: (signalData) => set((state) => ({
    signals: [{
      ...signalData,
      id: `sig-${Date.now()}`,
      timestamp: new Date(),
      status: 'new'
    }, ...state.signals].slice(0, 50)
  })),

  processSignal: (id) => set((state) => ({
    signals: state.signals.map(s => s.id === id ? { ...s, status: 'processed' } : s)
  })),

  updatePolicy: (updates) => set((state) => ({
    activePolicy: { ...state.activePolicy, ...updates }
  })),

  launchScenario: (id) => {
    const scenario = get().scenarios.find(s => s.id === id);
    if (!scenario) return;

    const simStore = useSimulationStore.getState();
    scenario.events.forEach((evt, index) => {
        setTimeout(() => {
            simStore.addEvent(evt);
        }, index * 2000); // Stagger events
    });
  },

  calculateROI: () => set((state) => {
    const simStore = useSimulationStore.getState();
    const logs = simStore.executionLogs;
    
    const investment = logs.reduce((acc, log) => acc + log.cost, 0);
    // Rough calculation: Each mitigation prevents approx $250k in cumulative loss
    const preventedLoss = logs.length * 250000;
    
    const newROI: ROIStatus = {
        totalInvestment: investment,
        projectedLossPrevented: preventedLoss,
        netGain: preventedLoss - investment,
        efficiencyRatio: investment > 0 ? preventedLoss / investment : 0
    };

    return {
        roiHistory: [newROI, ...state.roiHistory].slice(0, 30)
    };
  })
}));
