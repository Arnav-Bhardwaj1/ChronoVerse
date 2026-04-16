import React, { useState } from 'react';
import { useSentinelStore, ScenarioTemplate } from '../../store/useSentinelStore';
import { Play, AlertTriangle, Info, Zap, Skull, ShieldInfo } from 'lucide-react';

export const ScenarioLauncher: React.FC = () => {
  const { scenarios, launchScenario } = useSentinelStore();
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);

  const handleLaunch = (id: string) => {
    setActiveScenarioId(id);
    launchScenario(id);
    // Reset status after a delay
    setTimeout(() => setActiveScenarioId(null), 5000);
  };

  return (
    <div className="glass-panel p-6 flex flex-col gap-6 h-full">
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-magenta/10 border border-magenta/20">
                <Skull className="text-magenta" size={24} />
            </div>
            <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Scenario Laboratory</h3>
                <p className="text-[10px] text-secondary uppercase tracking-widest">Chaos Simulation Hub</p>
            </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-red/10 border border-red/20">
            <ShieldInfo size={14} className="text-red animate-pulse" />
            <span className="text-[10px] font-bold text-red uppercase">Sandbox Environment</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 overflow-y-auto pr-2">
        {scenarios.map((scenario) => (
          <ScenarioCard 
            key={scenario.id} 
            scenario={scenario} 
            isLaunching={activeScenarioId === scenario.id}
            onLaunch={() => handleLaunch(scenario.id)} 
          />
        ))}
      </div>

      <div className="mt-auto p-4 rounded-lg bg-black/40 border border-white/5 relative overflow-hidden">
        <div className="relative z-10 flex items-start gap-3">
            <AlertTriangle className="text-gold shrink-0 mt-0.5" size={16} />
            <div>
                <p className="text-[11px] font-bold text-white mb-1">Authorization Required</p>
                <p className="text-[10px] text-secondary leading-tight italic">
                    Launching extreme scenarios will bypass standard safety protocols and stress-test the entire supply network. Ensure strategy nodes are active.
                </p>
            </div>
        </div>
        {/* Animated background decoration */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full -mr-12 -mt-12 blur-2xl" />
      </div>
    </div>
  );
};

const ScenarioCard = ({ 
    scenario, 
    onLaunch,
    isLaunching 
}: { 
    scenario: ScenarioTemplate, 
    onLaunch: () => void,
    isLaunching: boolean 
}) => {
    const difficultyColors = {
        moderate: 'text-green border-green/20 bg-green/5',
        high: 'text-gold border-gold/20 bg-gold/5',
        extreme: 'text-red border-red/20 bg-red/5'
    };

    return (
        <div className={`p-4 rounded-xl border transition-all relative overflow-hidden group ${isLaunching ? 'border-magenta ring-1 ring-magenta/50' : 'border-white/10 hover:border-white/20 hover:bg-white/5'}`}>
            <div className="flex justify-between items-start mb-2">
                <div className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-widest border ${difficultyColors[scenario.difficulty]}`}>
                    {scenario.difficulty} RISK
                </div>
                <div className="flex items-center gap-1 text-[9px] text-secondary">
                    <Zap size={10} /> {scenario.events.length} Phases
                </div>
            </div>

            <h4 className="text-sm font-bold text-white mb-1 group-hover:text-magenta transition-colors">{scenario.name}</h4>
            <p className="text-[11px] text-secondary leading-normal mb-4">{scenario.description}</p>

            <button 
                onClick={onLaunch}
                disabled={isLaunching}
                className={`w-full py-2 rounded-lg flex items-center justify-center gap-2 text-xs font-bold transition-all ${isLaunching ? 'bg-magenta/20 text-magenta cursor-not-allowed' : 'bg-white/5 text-secondary hover:bg-magenta hover:text-white cursor-pointer'}`}
            >
                {isLaunching ? (
                    <>
                        <div className="w-3 h-3 border-2 border-magenta border-t-transparent rounded-full animate-spin" />
                        INITIATING...
                    </>
                ) : (
                    <>
                        <Play size={14} fill="currentColor" />
                        LAUNCH SIMULATION
                    </>
                )}
            </button>

            {/* Hover state decorations */}
            <div className="absolute -bottom-4 -right-4 opacity-0 group-hover:opacity-10 transition-opacity">
                <Skull size={64} />
            </div>
        </div>
    );
};
