import React from 'react';
import { useSentinelStore, IntelligenceSignal } from '../../store/useSentinelStore';
import { Radio, Info, BrainCircuit, Activity, ChevronRight, BarChart3 } from 'lucide-react';

export const IntelligenceFeed: React.FC = () => {
  const { signals, processSignal } = useSentinelStore();

  return (
    <div className="glass-panel w-full flex flex-col overflow-hidden h-full">
      {/* Header */}
      <div className="p-4 border-b flex justify-between items-center bg-black/20" style={{ borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2">
          <BrainCircuit className="text-cyan animate-pulse" size={20} />
          <h3 className="text-sm font-bold uppercase tracking-wider text-cyan">Strategic Intelligence Feed</h3>
        </div>
        <div className="flex items-center gap-4 text-[10px] text-secondary font-mono">
          <div className="flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan" /> LIVE
          </div>
          <div className="flex items-center gap-1 uppercase">
            Confidence Index: 84%
          </div>
        </div>
      </div>

      {/* Ticker Row */}
      <div className="bg-cyan/5 border-b border-cyan/20 h-8 flex items-center overflow-hidden whitespace-nowrap relative">
        <div className="flex animate-ticker gap-12 items-center">
            {signals.map(s => (
                <div key={`ticker-${s.id}`} className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-cyan font-bold">[{s.category.toUpperCase()}]</span>
                    <span className="text-white">{s.headline}</span>
                    <span className="text-secondary opacity-50">///</span>
                </div>
            ))}
            {/* Repeat for seamless loop */}
            {signals.map(s => (
                <div key={`ticker-rep-${s.id}`} className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="text-cyan font-bold">[{s.category.toUpperCase()}]</span>
                    <span className="text-white">{s.headline}</span>
                    <span className="text-secondary opacity-50">///</span>
                </div>
            ))}
        </div>
      </div>

      {/* Signal List */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-dot-grid">
        {signals.map((signal) => (
          <SignalCard key={signal.id} signal={signal} onProcess={() => processSignal(signal.id)} />
        ))}
        {signals.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-secondary opacity-50">
                <Radio size={32} className="mb-2" />
                <p className="text-xs italic">Awaiting new signals from deep-sea sensors...</p>
            </div>
        )}
      </div>
    </div>
  );
};

const SignalCard = ({ signal, onProcess }: { signal: IntelligenceSignal, onProcess: () => void }) => {
    const categoryColors = {
        geopolitical: 'var(--accent-magenta)',
        climate: 'var(--accent-blue)',
        market: 'var(--accent-gold)',
        cyber: 'var(--accent-cyan)'
    };

    return (
        <div className="group relative border rounded-lg p-3 transition-all hover:bg-white/5" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: categoryColors[signal.category] }} />
                    <span className="text-[10px] font-bold uppercase tracking-widest" style={{ color: categoryColors[signal.category] }}>{signal.category}</span>
                </div>
                <div className="text-[9px] text-secondary font-mono">{new Date(signal.timestamp).toLocaleTimeString()}</div>
            </div>

            <h4 className="text-sm font-semibold mb-1 text-white group-hover:text-cyan transition-colors">{signal.headline}</h4>
            <p className="text-[11px] text-secondary leading-relaxed mb-3 line-clamp-2">{signal.content}</p>

            <div className="flex items-center gap-4 border-t border-white/5 pt-3">
                <div className="flex-1">
                    <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-secondary uppercase">Confidence</span>
                        <span className="text-white">{(signal.confidence * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-cyan" style={{ width: `${signal.confidence * 100}%` }} />
                    </div>
                </div>
                <div className="flex-1">
                    <div className="flex justify-between text-[9px] mb-1">
                        <span className="text-secondary uppercase">Impact</span>
                        <span className="text-white">{(signal.impactPotential * 100).toFixed(0)}%</span>
                    </div>
                    <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full" style={{ width: `${signal.impactPotential * 100}%`, backgroundColor: signal.impactPotential > 0.7 ? 'var(--accent-red)' : 'var(--accent-gold)' }} />
                    </div>
                </div>
                <button 
                    onClick={onProcess}
                    className="p-1.5 rounded bg-white/5 hover:bg-cyan/20 border border-white/10 hover:border-cyan/40 transition-all text-secondary hover:text-cyan"
                >
                    <ChevronRight size={14} />
                </button>
            </div>

            {/* Hidden detail decoration */}
            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Activity size={12} className="text-secondary" />
            </div>
        </div>
    );
};
