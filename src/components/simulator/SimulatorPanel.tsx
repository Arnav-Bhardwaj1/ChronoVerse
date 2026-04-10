import React from 'react';
import { Play, AlertTriangle } from 'lucide-react';
import { useSimulationStore, EventType } from '../../store/useSimulationStore';

const SimulationCard = ({ title, type, severity, onClick }: { title: string, type: string, severity: string, onClick: () => void }) => (
  <div 
    className="border p-3 rounded-md cursor-pointer transition-colors" 
    style={{ borderColor: 'var(--border-color)', backgroundColor: 'rgba(0,0,0,0.2)' }}
    onClick={onClick}
    onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--border-highlight)'}
    onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
  >
    <div className="flex justify-between items-start mb-2">
      <h3 className="text-sm font-medium">{title}</h3>
      <AlertTriangle size={14} className={severity === 'High' ? 'text-red' : 'text-amber'} />
    </div>
    <div className="flex justify-between text-xs text-secondary mb-3">
      <span>Type: {type}</span>
      <span>Risk: {severity}</span>
    </div>
    <button className="w-full py-1.5 rounded text-xs font-semibold bg-[rgba(245,158,11,0.1)] text-amber hover:bg-[rgba(245,158,11,0.2)] transition-colors border-none cursor-pointer">
      Execute Scenario
    </button>
  </div>
);

export const SimulatorPanel: React.FC = () => {
  const { addEvent } = useSimulationStore();

  const handleSimulate = (type: EventType, name: string) => {
    if (type === 'weather') {
      addEvent({
        title: `Typhoon near ${name}`,
        type,
        description: 'Severe weather causing logistics disruption.',
        affectedLocationIds: ['loc-1', 'loc-6'], // Targeting Asia
        affectedRouteIds: ['rt-1', 'rt-2', 'rt-5', 'rt-6'],
        severity: 4
      });
    } else if (type === 'port_strike') {
      addEvent({
        title: `Strike at ${name}`,
        type,
        description: 'Workers strike at major port facility.',
        affectedLocationIds: ['loc-2'], // Rotterdam
        affectedRouteIds: ['rt-2', 'rt-3'],
        severity: 3
      });
    }
  };

  return (
    <div className="glass-panel p-5 h-fit flex flex-col gap-4 mt-6 ml-6 relative z-10" style={{ width: '320px' }}>
      <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: 'var(--border-color)' }}>
        <Play size={18} className="text-blue-400" />
        <h2 className="text-lg font-semibold tracking-wide">Simulation Engine</h2>
      </div>

      <div className="flex flex-col gap-3">
        <p className="text-sm text-secondary mb-2">Trigger global disruption events to simulate supply chain resilience.</p>
        
        <SimulationCard 
          title="Typhoon (Asia-Pacific)" 
          type="Weather" 
          severity="High"
          onClick={() => handleSimulate('weather', 'Shanghai/Tokyo')}
        />
        
        <SimulationCard 
          title="Labor Strike (Europe)" 
          type="Industrial" 
          severity="Medium"
          onClick={() => handleSimulate('port_strike', 'Rotterdam')}
        />
      </div>
    </div>
  );
};
