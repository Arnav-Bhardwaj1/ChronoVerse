import React, { useState, useMemo } from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useSentinelStore } from '../../store/useSentinelStore';
import { 
    Activity, 
    BarChart3, 
    History, 
    Zap, 
    ShieldCheck, 
    TrendingUp, 
    Search,
    Filter,
    ArrowRightCircle,
    Download
} from 'lucide-react';
import { 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell
} from 'recharts';

export const SentinelAnalysisView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'efficacy' | 'history' | 'spectrum'>('efficacy');
  const { history, jumpToTimeline, executionLogs } = useSimulationStore();
  const { roiHistory } = useSentinelStore();

  return (
    <div className="w-full h-full bg-bg-primary flex flex-col p-8 overflow-hidden animate-in fade-in duration-500">
      {/* Header Area */}
      <div className="flex justify-between items-end mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck size={20} className="text-gold" />
            <span className="text-secondary text-xs font-bold uppercase tracking-[0.2em]">Strategic Oversight</span>
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">Sentinel Analysis Suite</h1>
        </div>

        <div className="flex gap-2 p-1 bg-black/40 border border-white/5 rounded-xl h-fit">
            <TabButton 
                active={activeTab === 'efficacy'} 
                icon={<BarChart3 size={16} />} 
                label="Strategy Efficacy" 
                onClick={() => setActiveTab('efficacy')} 
            />
            <TabButton 
                active={activeTab === 'history'} 
                icon={<History size={16} />} 
                label="Timeline Depth" 
                onClick={() => setActiveTab('history')} 
            />
            <TabButton 
                active={activeTab === 'spectrum'} 
                icon={<Activity size={16} />} 
                label="Risk Spectrum" 
                onClick={() => setActiveTab('spectrum')} 
            />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0">
        {activeTab === 'efficacy' && <EfficacyPanel executionLogs={executionLogs} roiHistory={roiHistory} />}
        {activeTab === 'history' && <HistoryPanel history={history} onJump={jumpToTimeline} />}
        {activeTab === 'spectrum' && <SpectrumPanel />}
      </div>
    </div>
  );
};

const TabButton = ({ active, icon, label, onClick }: any) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-6 py-2.5 rounded-lg transition-all text-xs font-bold uppercase tracking-wider ${active ? 'bg-white/10 text-gold border border-white/10 shadow-lg' : 'text-secondary hover:text-white'}`}
    >
        {icon} {label}
    </button>
);

/* --- TAB: EFFICACY --- */
const EfficacyPanel = ({ executionLogs, roiHistory }: any) => {
    const barData = useMemo(() => {
        // Group logs by nodeId and calculate savings
        const nodePerf: Record<string, { name: string, success: number, cost: number }> = {};
        executionLogs.forEach((log: any) => {
            if (!nodePerf[log.nodeId]) nodePerf[log.nodeId] = { name: log.message.split('executing ')[1] || 'Action', success: 0, cost: 0 };
            nodePerf[log.nodeId].success++;
            nodePerf[log.nodeId].cost += log.cost;
        });

        return Object.values(nodePerf).map(p => ({
            name: p.name,
            score: p.success * 15,
            cost: p.cost / 1000
        })).slice(0, 8);
    }, [executionLogs]);

    const chartData = useMemo(() => {
        return roiHistory.map((h: any, i: number) => ({
            time: i,
            gain: h.netGain / 1000,
            eff: h.efficiencyRatio
        })).reverse();
    }, [roiHistory]);

    return (
        <div className="grid grid-cols-12 gap-8 h-full">
            <div className="col-span-8 flex flex-col gap-8">
                {/* ROI Performance Area Map */}
                <div className="glass-panel p-6 flex flex-col h-1/2">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                            <TrendingUp size={16} className="text-green" /> Net Savings Performance (k$)
                        </h3>
                        <div className="flex items-center gap-2">
                             <span className="text-[10px] text-secondary">REAL-TIME TELEMETRY ACTIVE</span>
                             <div className="w-1.5 h-1.5 rounded-full bg-green animate-pulse" />
                        </div>
                    </div>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorGain" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--accent-gold)" stopOpacity={0.4}/>
                                        <stop offset="95%" stopColor="var(--accent-gold)" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="time" hide />
                                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip 
                                    contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                                    itemStyle={{ color: '#fff' }}
                                />
                                <Area type="monotone" dataKey="gain" stroke="var(--accent-gold)" strokeWidth={3} fillOpacity={1} fill="url(#colorGain)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Node Performance Bars */}
                <div className="glass-panel p-6 flex-1 flex flex-col">
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-2 text-secondary">
                        <Zap size={16} className="text-gold" /> Strategic Node Performance Scorecard
                    </h3>
                    <div className="flex-1">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={barData} layout="vertical">
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="rgba(255,255,255,0.5)" fontSize={10} width={120} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: 'rgba(0,0,0,0.8)', border: '1px solid var(--border-color)' }} />
                                <Bar dataKey="score" radius={[0, 4, 4, 0]} barSize={20}>
                                    {barData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? 'var(--accent-gold)' : 'var(--accent-cyan)'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Sidebar Stats */}
            <div className="col-span-4 flex flex-col gap-6">
                <div className="glass-panel p-6 bg-gold/5 flex flex-col gap-4 border-gold/20">
                    <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-gold uppercase tracking-widest">Efficiency Benchmark</span>
                        <BarChart3 className="text-gold" size={18} />
                    </div>
                    <div>
                        <div className="text-3xl font-bold text-white mb-1">
                            {roiHistory[0]?.efficiencyRatio.toFixed(2) || '0.00'}<span className="text-xs text-secondary ml-1">avg/x</span>
                        </div>
                        <p className="text-[11px] text-secondary leading-normal">
                            System-wide ROI across all active automated response policies. Mitigation efficiency is 24% higher than manual intervention benchmarks.
                        </p>
                    </div>
                </div>

                <div className="flex-1 glass-panel p-6 flex flex-col">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-secondary mb-4">Live Execution Journal</h3>
                    <div className="flex-1 overflow-y-auto pr-2 flex flex-col gap-3 no-scrollbar">
                        {executionLogs.map((log: any, i: number) => (
                            <div key={log.id} className="flex gap-3 items-start animate-in slide-in-from-right duration-300" style={{ animationDelay: `${i * 100}ms` }}>
                                <div className="p-1 rounded bg-white/5 mt-1">
                                    <ArrowRightCircle size={12} className="text-gold" />
                                </div>
                                <div>
                                    <p className="text-[11px] text-white font-medium leading-tight">{log.message}</p>
                                    <div className="flex gap-2 text-[9px] text-secondary mt-1 font-mono uppercase">
                                        <span>Cost: ${log.cost.toLocaleString()}</span>
                                        <span>•</span>
                                        <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    <button className="mt-6 w-full py-2 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-widest text-secondary hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                        <Download size={14} /> Download Strategic Audit (PDF)
                    </button>
                </div>
            </div>
        </div>
    );
};

/* --- TAB: HISTORY --- */
const HistoryPanel = ({ history, onJump }: any) => {
    return (
        <div className="h-full flex flex-col glass-panel overflow-hidden border-none bg-transparent">
            <div className="flex items-center justify-between mb-8">
                 <div className="flex items-center gap-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/10">
                        <Search className="text-secondary" size={20} />
                    </div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Timeline State Archives</h3>
                 </div>
                 <div className="flex gap-4">
                    <div className="px-4 py-2 bg-black/40 border border-white/5 rounded-lg flex items-center gap-2 text-xs text-secondary">
                        <Filter size={14} /> Filter: All Disruptions
                    </div>
                 </div>
            </div>

            <div className="flex-1 overflow-y-auto pr-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-8">
                {history.map((snapshot: any, index: number) => (
                    <div 
                        key={`snap-${index}`} 
                        className="glass-panel p-5 group cursor-pointer hover:border-gold/30 hover:bg-gold/5 transition-all relative overflow-hidden"
                        onClick={() => onJump(index)}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex flex-col">
                                <span className="text-[10px] text-secondary font-mono">T-{history.length - index - 1} FRAME</span>
                                <span className="text-sm font-bold text-white">{new Date(snapshot.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <div className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${snapshot.globalRiskScore > 40 ? 'bg-red/10 text-red' : 'bg-green/10 text-green'}`}>
                                Risk: {snapshot.globalRiskScore}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="p-2 bg-black/20 rounded">
                                <div className="text-[9px] text-secondary uppercase mb-1">Treasury</div>
                                <div className="text-xs font-bold font-mono text-white">${(snapshot.treasury / 1000).toFixed(0)}k</div>
                            </div>
                            <div className="p-2 bg-black/20 rounded">
                                <div className="text-[9px] text-secondary uppercase mb-1">Events</div>
                                <div className="text-xs font-bold font-mono text-white">{snapshot.events.length} Active</div>
                            </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] font-bold text-secondary uppercase group-hover:text-gold transition-colors">
                            REPLAY FROM THIS STATE <ArrowRightCircle size={14} />
                        </div>
                        
                        {/* Frame decorative lines */}
                        <div className="absolute top-0 right-0 w-16 h-1 blur-sm bg-gold/10 group-hover:bg-gold/40 transition-all" />
                    </div>
                ))}
                {history.length === 0 && (
                    <div className="col-span-full h-64 flex flex-col items-center justify-center text-secondary">
                        <History size={48} className="opacity-10 mb-4" />
                        <p className="text-lg font-medium opacity-30">No historical snapshots recorded yet.</p>
                        <p className="text-sm opacity-20">Archives generate every 10 seconds of simulation time.</p>
                    </div>
                )}
            </div>
        </div>
    );
}

/* --- TAB: SPECTRUM --- */
const SpectrumPanel = () => {
    return (
        <div className="h-full grid grid-cols-2 gap-8">
            <div className="glass-panel p-8 flex flex-col items-center justify-center bg-dot-grid relative">
                <div className="absolute top-8 left-8">
                    <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-cyan">Threat Vector Map</h3>
                </div>
                {/* Radar/Spider chart placeholder decorative SVG */}
                <svg viewBox="0 0 100 100" className="w-64 h-64 opacity-60">
                    <circle cx="50" cy="50" r="40" fill="none" stroke="var(--accent-cyan)" strokeWidth="0.5" strokeDasharray="2 2" />
                    <circle cx="50" cy="50" r="30" fill="none" stroke="var(--accent-cyan)" strokeWidth="0.5" strokeDasharray="2 2" />
                    <circle cx="50" cy="50" r="20" fill="none" stroke="var(--accent-cyan)" strokeWidth="0.5" strokeDasharray="2 2" />
                    <line x1="50" y1="10" x2="50" y2="90" stroke="var(--accent-cyan)" strokeWidth="0.3" opacity="0.5" />
                    <line x1="10" y1="50" x2="90" y2="50" stroke="var(--accent-cyan)" strokeWidth="0.3" opacity="0.5" />
                    <polygon points="50,20 80,45 70,80 30,75 25,40" fill="rgba(34, 211, 238, 0.2)" stroke="var(--accent-cyan)" strokeWidth="1" />
                    <circle cx="50" cy="20" r="1.5" fill="var(--accent-cyan)" />
                    <circle cx="80" cy="45" r="1.5" fill="var(--accent-cyan)" />
                    <circle cx="70" cy="80" r="1.5" fill="var(--accent-cyan)" />
                    <circle cx="30" cy="75" r="1.5" fill="var(--accent-cyan)" />
                    <circle cx="25" cy="40" r="1.5" fill="var(--accent-cyan)" />
                </svg>
                <div className="mt-8 grid grid-cols-2 gap-x-12 gap-y-4">
                    <SpectrumStat label="Climate" value="Low" color="text-blue" />
                    <SpectrumStat label="Geopolitical" value="Critical" color="text-red" />
                    <SpectrumStat label="Cyber" value="High" color="text-cyan" />
                    <SpectrumStat label="Economic" value="Stable" color="text-green" />
                </div>
            </div>

            <div className="flex flex-col gap-8">
                <div className="glass-panel p-6 flex-1">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-secondary mb-4">Sentiment Intelligence Overlay</h3>
                    <div className="space-y-6">
                        <SentimentRow label="Global Logistics Index" value={68} />
                        <SentimentRow label="Market Risk Appetite" value={42} />
                        <SentimentRow label="Supplier Stability Score" value={89} />
                        <SentimentRow label="Consumer Confidence" value={55} />
                    </div>
                </div>
                <div className="p-8 border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center text-center">
                    <ShieldCheck className="text-secondary opacity-30 mb-4" size={40} />
                    <p className="text-secondary text-xs italic leading-relaxed max-w-[200px]">
                        "Strategic foresight is the only insurance against tomorrow's entropy."
                    </p>
                    <span className="text-[9px] text-secondary mt-2 opacity-20 uppercase font-mono">— SENTINEL CORE AI</span>
                </div>
            </div>
        </div>
    );
};

const SpectrumStat = ({ label, value, color }: any) => (
    <div className="flex flex-col">
        <span className="text-[10px] text-secondary uppercase font-bold tracking-widest">{label}</span>
        <span className={`text-sm font-bold ${color}`}>{value}</span>
    </div>
);

const SentimentRow = ({ label, value }: any) => (
    <div>
        <div className="flex justify-between text-[11px] font-bold text-white mb-2">
            <span>{label}</span>
            <span className="text-secondary">{value}%</span>
        </div>
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <div className="h-full bg-white/20 transition-all duration-1000" style={{ width: `${value}%` }} />
        </div>
    </div>
);
