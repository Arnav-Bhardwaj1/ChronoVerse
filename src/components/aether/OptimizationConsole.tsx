import React from 'react';
import { Settings, Shield, Zap, Leaf, BrainCircuit } from 'lucide-react';
import { useAetherStore } from '../../store/useAetherStore';

export const OptimizationConsole: React.FC = () => {
  const { isAutoRerouteEnabled, toggleAutoReroute, fleetPolicy, setFleetPolicy } = useAetherStore();

  return (
    <div className="aether-glass-panel optimization-console">
      <div className="flex items-center gap-2 mb-6">
        <BrainCircuit className="text-purple-400" size={20} />
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Policy Optimizer</h2>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-semibold text-slate-300">Autonomous Rerouting</span>
            <button 
              className={`w-10 h-5 rounded-full transition-colors relative ${isAutoRerouteEnabled ? 'bg-blue-600' : 'bg-slate-700'}`}
              onClick={toggleAutoReroute}
            >
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-transform ${isAutoRerouteEnabled ? 'left-6' : 'left-1'}`}></div>
            </button>
          </div>
          <p className="text-[10px] text-slate-500">Enable units to automatically recalculate paths when disruptions are detected in their trajectory.</p>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-300">Operational Priority</span>
          <div className="policy-selector">
            <button 
              className={`policy-btn ${fleetPolicy === 'SPEED' ? 'active' : ''}`}
              onClick={() => setFleetPolicy('SPEED')}
            >
              <div className="flex flex-col items-center gap-1">
                <Zap size={14} />
                <span>Speed</span>
              </div>
            </button>
            <button 
              className={`policy-btn ${fleetPolicy === 'EFFICIENCY' ? 'active' : ''}`}
              onClick={() => setFleetPolicy('EFFICIENCY')}
            >
              <div className="flex flex-col items-center gap-1">
                <Leaf size={14} />
                <span>Eco</span>
              </div>
            </button>
            <button 
              className={`policy-btn ${fleetPolicy === 'SAFETY' ? 'active' : ''}`}
              onClick={() => setFleetPolicy('SAFETY')}
            >
              <div className="flex flex-col items-center gap-1">
                <Shield size={14} />
                <span>Safety</span>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-slate-900/50 p-4 rounded-lg border border-white/5">
          <div className="text-[10px] font-bold text-blue-400 uppercase mb-2">AI Optimization Active</div>
          <div className="space-y-2">
             <div className="flex justify-between items-center">
               <span className="text-[10px] text-slate-400">Pathfinding Accuracy</span>
               <span className="text-[10px] font-mono text-white">99.4%</span>
             </div>
             <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500 w-[94%]"></div>
             </div>
             <div className="flex justify-between items-center">
               <span className="text-[10px] text-slate-400">Resource Allocation</span>
               <span className="text-[10px] font-mono text-white">Balanced</span>
             </div>
          </div>
        </div>
      </div>

      <div className="mt-auto">
        <button className="w-full bg-transparent hover:bg-white/5 text-slate-400 text-[10px] font-bold py-2 rounded border border-white/5 transition-colors uppercase tracking-widest">
           Advanced Fleet Config
        </button>
      </div>
    </div>
  );
};
