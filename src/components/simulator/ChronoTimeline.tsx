import React from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { History, Rewind, Play, Timer } from 'lucide-react';

export const ChronoTimeline: React.FC = () => {
  const { history, jumpToTimeline, takeSnapshot } = useSimulationStore();

  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-50 w-[80%] max-w-4xl">
      <div className="glass-panel p-4 flex flex-col gap-3 border-t-2" style={{ borderTopColor: 'var(--accent-amber)' }}>
        <div className="flex justify-between items-center mb-1">
          <div className="flex items-center gap-2">
            <History size={16} className="text-amber" />
            <span className="text-xs font-bold uppercase tracking-tighter">Temporal Log</span>
          </div>
          <button 
            onClick={takeSnapshot}
            className="text-[10px] px-2 py-1 rounded bg-amber/10 border border-amber/30 text-amber hover:bg-amber/20 transition-all uppercase font-bold"
          >
            Commit Snapshot
          </button>
        </div>

        <div className="relative flex items-center gap-1 group">
            {history.length === 0 ? (
                <div className="w-full text-center py-2 text-[10px] text-secondary italic opacity-50">
                    Simulation started. Awaiting temporal telemetry...
                </div>
            ) : (
                <div className="flex w-full h-8 items-center bg-black/40 rounded px-2 gap-2 overflow-x-auto no-scrollbar">
                    {history.map((snapshot, idx) => (
                        <div 
                            key={idx}
                            onClick={() => jumpToTimeline(idx)}
                            className="group/node cursor-pointer relative"
                        >
                            <div className={`w-3 h-3 rounded-full border-2 transition-all ${idx === history.length - 1 ? 'bg-amber border-amber shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-transparent border-secondary hover:border-amber hover:scale-125'}`} />
                            
                            {/* Tooltip */}
                            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover/node:opacity-100 transition-opacity bg-slate-900 border border-border-color p-2 rounded text-[9px] pointer-events-none whitespace-nowrap z-[60]">
                                <div className="text-white font-bold">Snapshot T-{history.length - 1 - idx}</div>
                                <div className="text-secondary">{snapshot.timestamp.toLocaleTimeString()}</div>
                                <div className="flex gap-2 mt-1">
                                    <span className="text-red">Risk: {snapshot.globalRiskScore.toFixed(0)}</span>
                                    <span className="text-green">${(snapshot.treasury/1000000).toFixed(1)}M</span>
                                </div>
                            </div>
                        </div>
                    ))}
                    
                    {/* Visual Connector */}
                    <div className="absolute left-4 right-4 h-[1px] bg-white/10 -z-10" />
                </div>
            )}
        </div>

        <div className="flex justify-between items-center px-1">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1 text-[10px] text-secondary">
                    <Rewind size={10} />
                    <span>Back-test enabled</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-amber">
                    <Timer size={10} />
                    <span>Horizon: {history.length}/20</span>
                </div>
            </div>
            <div className="text-[10px] text-secondary font-mono">
                {history.length > 0 ? history[history.length-1].timestamp.toLocaleTimeString() : '--:--:--'}
            </div>
        </div>
      </div>
    </div>
  );
};
