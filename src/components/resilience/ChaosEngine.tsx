import React from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Flame, ShieldAlert, Cpu, Zap, Radio } from 'lucide-react';

export const ChaosEngine: React.FC = () => {
  const { chaosMode, triggerBlackSwan, toggleChaosMode } = useSimulationStore();

  const blackSwans = [
    {
      id: 'solar_flare',
      label: 'Solar Flare',
      desc: 'Disrupts all digital routing & sensor telemetry',
      icon: <Radio className="text-orange-500" />,
      risk: '+30%'
    },
    {
      id: 'cyber_breach',
      label: 'Cyber Breach',
      desc: 'Compromises automated response logic',
      icon: <Cpu className="text-purple-500" />,
      risk: '+15%'
    },
    {
      id: 'inflation',
      label: 'Hyper-Inflation',
      desc: 'Mitigation costs increase by 1000%',
      icon: <Flame className="text-red" />,
      risk: 'Cost Spike'
    }
  ];

  return (
    <div className="glass-panel p-5 mt-4 border-l-4 border-l-red bg-red/5 relative overflow-hidden group">
      {/* Glitch Overlay Effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')] mix-blend-overlay" />
      
      <div className="flex justify-between items-center mb-4 relative z-10">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-widest text-red flex items-center gap-2">
            <ShieldAlert size={16} /> Chaos Engine
          </h2>
          <p className="text-[10px] text-secondary">Stress-test system resilience parameters</p>
        </div>
        <div className="flex items-center gap-2">
            <span className={`text-[9px] font-bold ${chaosMode.isActive ? 'text-red animate-pulse' : 'text-secondary'}`}>
                {chaosMode.isActive ? 'ERR_SYSTEM_UNSTABLE' : 'STABLE'}
            </span>
            <button 
                onClick={toggleChaosMode}
                className={`w-8 h-4 rounded-full relative transition-all ${chaosMode.isActive ? 'bg-red' : 'bg-slate-700'}`}
            >
                <div className={`absolute top-1 w-2 h-2 rounded-full bg-white transition-all ${chaosMode.isActive ? 'left-5' : 'left-1'}`} />
            </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 relative z-10">
        {blackSwans.map((swan) => (
          <button
            key={swan.id}
            onClick={() => triggerBlackSwan(swan.id as any)}
            disabled={!chaosMode.isActive}
            className={`flex items-center justify-between p-3 rounded border transition-all text-left ${
              chaosMode.isActive 
                ? 'border-red/30 bg-red/10 hover:bg-red/20 active:scale-95' 
                : 'border-white/5 bg-white/5 opacity-50 cursor-not-allowed'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-black/40 rounded">
                {swan.icon}
              </div>
              <div>
                <div className="text-xs font-bold text-white">{swan.label}</div>
                <div className="text-[9px] text-secondary max-w-[120px]">{swan.desc}</div>
              </div>
            </div>
            <div className="text-[10px] font-mono font-bold text-red bg-red/10 px-1.5 py-0.5 rounded">
              {swan.risk}
            </div>
          </button>
        ))}
      </div>

      {chaosMode.activeAnomalies.length > 0 && (
          <div className="mt-4 pt-3 border-t border-red/20">
              <div className="text-[9px] text-red font-bold uppercase mb-2">Active Anomalies</div>
              <div className="flex flex-wrap gap-2">
                  {chaosMode.activeAnomalies.map(a => (
                      <span key={a} className="text-[8px] bg-red/20 text-red px-2 py-0.5 rounded border border-red/30 animate-pulse">
                          {a.toUpperCase()}
                      </span>
                  ))}
              </div>
          </div>
      )}

      {/* Futuristic Scanline */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-red/20 animate-[scanline_4s_linear_infinite] pointer-events-none" />
    </div>
  );
};
