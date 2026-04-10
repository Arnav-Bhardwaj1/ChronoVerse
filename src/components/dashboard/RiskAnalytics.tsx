import React, { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertCircle, Target, ZapOff } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const RiskAnalytics: React.FC = () => {
  const { globalRiskScore, events, resolveEvent } = useSimulationStore();
  const activeEvents = events.filter(e => e.status === 'active');

  const riskData = useMemo(() => {
    const data = [];
    for (let i = 10; i >= 0; i--) {
        data.push({
            time: `T-${i}`,
            score: i === 0 ? globalRiskScore : Math.max(10, globalRiskScore - (i * 2) + Math.sin(i)*10)
        });
    }
    return data;
  }, [globalRiskScore]);

  return (
    <div className="glass-panel p-5 h-fit flex flex-col gap-6 mt-6 mr-6 relative z-10" style={{ width: '380px' }}>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold tracking-wide flex items-center gap-2">
           <Target size={18} className="text-amber" /> Impact Analytics
        </h2>
        <p className="text-xs text-secondary">Real-time supply chain telemetry</p>
      </div>

      {/* Main KPI */}
      <div className="flex gap-4">
        <div className="flex-1 rounded p-3" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)' }}>
           <div className="text-xs text-secondary mb-1">Financial Impact</div>
           <div className={`text-2xl font-bold ${activeEvents.length > 0 ? 'text-red' : 'text-primary'}`}>
             ${(activeEvents.length * 2.4).toFixed(1)}M<span className="text-sm text-secondary">/day</span>
           </div>
        </div>
        <div className="flex-1 rounded p-3" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)' }}>
           <div className="text-xs text-secondary mb-1">Logistics Delay</div>
           <div className={`text-2xl font-bold ${activeEvents.length > 0 ? 'text-amber' : 'text-primary'}`}>
             +{activeEvents.length * 18}<span className="text-sm text-secondary">hrs</span>
           </div>
        </div>
      </div>

      {/* Chart */}
      <div className="h-40 w-full">
        <h3 className="text-xs text-secondary mb-2">Global Risk Profile (Last 10 Days)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={riskData} margin={{ top: 5, right: 0, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={globalRiskScore > 50 ? "#ef4444" : "#f59e0b"} stopOpacity={0.3}/>
                <stop offset="95%" stopColor={globalRiskScore > 50 ? "#ef4444" : "#f59e0b"} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={10} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '4px', fontSize: '12px' }} 
              itemStyle={{ color: '#fff' }}
            />
            <Area type="monotone" dataKey="score" stroke={globalRiskScore > 50 ? "#ef4444" : "#f59e0b"} fillOpacity={1} fill="url(#colorScore)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Active Events */}
      <div className="flex flex-col gap-2 relative">
         <h3 className="text-xs text-secondary font-medium">Active Anomalies</h3>
         {activeEvents.length === 0 ? (
           <div className="text-sm text-secondary italic py-2 text-center rounded border border-dashed" style={{ background: 'rgba(0,0,0,0.1)', borderColor: 'rgba(148, 163, 184, 0.2)' }}>
             System Nominal. No active disruptions.
           </div>
         ) : (
           <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
             {activeEvents.map(evt => (
               <div key={evt.id} className="border rounded p-3 flex justify-between items-center group" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
                 <div>
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle size={14} className="text-red" />
                      <span className="text-sm font-semibold">{evt.title}</span>
                    </div>
                    <div className="text-xs text-secondary">{evt.description}</div>
                 </div>
                 <button 
                   onClick={() => resolveEvent(evt.id)}
                   className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-secondary hover:text-white transition-all cursor-pointer border-none bg-transparent"
                   title="Resolve Anomaly"
                   style={{ ':hover': { backgroundColor: 'rgba(255,255,255,0.1)' } } as any}
                 >
                   <ZapOff size={16} />
                 </button>
               </div>
             ))}
           </div>
         )}
      </div>
    </div>
  );
};
