import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { useDigitalTwinStore } from '../../store/useDigitalTwinStore';
import { 
    Activity, 
    Share2, 
    TrendingUp, 
    Cpu, 
    Zap, 
    Database, 
    Globe, 
    Shield,
    Clock,
    GitBranch,
    BarChart3,
    Maximize2,
    Settings,
    ChevronDown,
    Search
} from 'lucide-react';
import './DigitalTwin.css';

// Placeholder components - will be extracted to separate files
import { FluxTopologyMap } from './FluxTopologyMap';
import { ScenarioBrancher } from './ScenarioBrancher';
import { MacroGlobalPulse } from './MacroGlobalPulse';

export const DigitalTwinHQ: React.FC = () => {
    const { locations, routes, events, globalRiskScore, treasury, setViewMode } = useSimulationStore();
    const { 
        regionalFlux, 
        macroIndices, 
        initializeFlux, 
        updateFlux, 
        updateMacroState,
        isAnalyzing,
        runDeepAnalysis
    } = useDigitalTwinStore();

    const [activeTab, setActiveTab] = useState<'topology' | 'scenario' | 'analytics'>('topology');

    // Sync stores
    useEffect(() => {
        if (Object.keys(regionalFlux).length === 0 && locations.length > 0) {
            initializeFlux(locations);
        }
    }, [locations, initializeFlux]);

    useEffect(() => {
        updateFlux(locations, routes, events);
        updateMacroState(globalRiskScore);
    }, [locations, routes, events, globalRiskScore, updateFlux, updateMacroState]);

    return (
        <div className="digital-twin-container">
            {/* TOP COMMAND BAR */}
            <header className="twin-header">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                            <Share2 className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">CHRONO-TWIN</h1>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                                <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Flux-State: Synchronized // Node: DT-Alpha</span>
                            </div>
                        </div>
                    </div>

                    <nav className="hidden lg:flex items-center gap-1 bg-white/5 p-1 rounded-xl border border-white/10">
                        <NavButton 
                            active={activeTab === 'topology'} 
                            onClick={() => setActiveTab('topology')} 
                            icon={<Zap size={14} />} 
                            label="Flux Topology" 
                        />
                        <NavButton 
                            active={activeTab === 'scenario'} 
                            onClick={() => setActiveTab('scenario')} 
                            icon={<GitBranch size={14} />} 
                            label="Scenario Explorer" 
                        />
                        <NavButton 
                            active={activeTab === 'analytics'} 
                            onClick={() => setActiveTab('analytics')} 
                            icon={<BarChart3 size={14} />} 
                            label="Macro Analysis" 
                        />
                    </nav>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-10">
                        <QuickStat label="Global Flux" value={`${(Object.values(regionalFlux).reduce((acc, f) => acc + f.fluxValue, 0) / Math.max(1, locations.length)).toFixed(1)}%`} color="text-sky-400" />
                        <QuickStat label="Trade Velocity" value={macroIndices.globalTradeVelocity.toFixed(2)} color="text-emerald-400" />
                        <QuickStat label="Treasury" value={`$${(treasury / 1000000).toFixed(1)}M`} color="text-amber-400" />
                    </div>
                    
                    <div className="h-8 w-px bg-white/10" />
                    
                    <button 
                        onClick={() => setViewMode('live_map')}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                    >
                        <Maximize2 size={20} />
                    </button>
                    <button className="p-2.5 rounded-xl bg-sky-500 text-white hover:bg-sky-400 transition-all shadow-lg shadow-sky-500/20">
                        <Activity size={20} />
                    </button>
                </div>
            </header>

            {/* MAIN CONTENT GRID */}
            <main className="twin-grid">
                
                {/* LEFT SIDEBAR: REGIONAL STABILITY */}
                <aside className="glass-card flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-white/5 flex justify-between items-center bg-white/5">
                        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                             <Database size={14} className="text-sky-400" /> Regional Stability
                        </h2>
                        <Settings size={14} className="text-slate-600 cursor-pointer hover:text-slate-400" />
                    </div>
                    
                    <div className="flex-1 overflow-y-auto twin-sidebar p-4 space-y-4">
                        {locations.map(loc => {
                            const flux = regionalFlux[loc.id] || { fluxValue: 100, logisticalStability: 1, economicHealth: 1 };
                            return (
                                <div key={loc.id} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-all group">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-sm font-bold text-white group-hover:text-sky-400 transition-colors">{loc.name}</h3>
                                            <span className="text-[10px] text-slate-500 uppercase font-mono">{loc.type}</span>
                                        </div>
                                        <div className={`text-xs font-black font-mono ${flux.fluxValue > 80 ? 'text-emerald-400' : flux.fluxValue > 50 ? 'text-amber-400' : 'text-rose-400'}`}>
                                            {flux.fluxValue.toFixed(0)}%
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-3">
                                        <MiniMetric label="Logistical" value={flux.logisticalStability * 100} color="bg-sky-400" />
                                        <MiniMetric label="Economic" value={flux.economicHealth * 100} color="bg-indigo-400" />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="p-4 bg-white/5 border-t border-white/5">
                        <button 
                            onClick={() => runDeepAnalysis()}
                            disabled={isAnalyzing}
                            className={`w-full py-3 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-all ${isAnalyzing ? 'bg-slate-800 text-slate-500' : 'bg-sky-500/10 text-sky-400 border border-sky-500/30 hover:bg-sky-500 hover:text-white'}`}
                        >
                            {isAnalyzing ? <Clock size={14} className="animate-spin" /> : <Activity size={14} />}
                            {isAnalyzing ? 'Analyzing Ripples...' : 'Run Propagation Scan'}
                        </button>
                    </div>
                </aside>

                {/* CENTER: CORE VIEWPORT */}
                <section className="flex flex-col gap-6">
                    <div className="flex-1 canvas-container glass-card">
                        {activeTab === 'topology' && <FluxTopologyMap />}
                        {activeTab === 'scenario' && <ScenarioBrancher />}
                        {activeTab === 'analytics' && <MacroGlobalPulse />}
                        
                        {/* VIEWPORT CONTROLS */}
                        <div className="absolute top-6 left-6 z-10 flex gap-4">
                            <div className="flex items-center gap-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-lg px-3 py-1.5">
                                <Globe size={14} className="text-sky-400" />
                                <span className="text-[10px] font-mono text-slate-300 font-bold uppercase tracking-widest underline decoration-sky-500/50 underline-offset-4">
                                    {activeTab.toUpperCase()} OVERLAY
                                </span>
                            </div>
                        </div>

                        <div className="absolute bottom-6 right-6 flex gap-2">
                             <div className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/10 flex items-center gap-2 text-[10px] font-black text-emerald-400">
                                <Activity size={12} /> REAL-TIME FLUX SYNC
                             </div>
                        </div>
                    </div>
                </section>

                {/* RIGHT SIDEBAR: MACRO & ALERTS */}
                <aside className="flex flex-col gap-6">
                    <div className="flex-1 glass-card p-6 flex flex-col gap-6">
                        <div>
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <TrendingUp size={14} className="text-emerald-400" /> Macro Indices
                            </h2>
                            <div className="macro-stats-grid">
                                <MacroStatItem label="Sentiment" value={`${macroIndices.consumerSentiment.toFixed(1)}%`} change="+2.4" />
                                <MacroStatItem label="Inflation" value={`${macroIndices.inflationPulse.toFixed(1)}%`} change="-0.2" color="red" />
                                <MacroStatItem label="Velocity" value={macroIndices.globalTradeVelocity.toFixed(2)} change="+0.05" />
                                <MacroStatItem label="Resilience" value={macroIndices.systemResilience.toFixed(2)} change="-0.01" color="amber" />
                            </div>
                        </div>

                        <div className="flex-1 border-t border-white/5 pt-6 overflow-hidden flex flex-col">
                             <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                                <Shield size={14} className="text-rose-400" /> Crisis Prediction
                            </h2>
                            <div className="flex-1 overflow-y-auto space-y-3 twin-sidebar">
                                {events.filter(e => e.status === 'active').map(evt => (
                                    <div key={evt.id} className="p-3 rounded-lg bg-rose-500/5 border border-rose-500/10 flex gap-3 items-start">
                                        <div className="mt-1 w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)] shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold text-rose-200">{evt.title}</p>
                                            <p className="text-[9px] text-rose-400/70 line-clamp-2 mt-0.5">{evt.description}</p>
                                        </div>
                                    </div>
                                ))}
                                {events.filter(e => e.status === 'active').length === 0 && (
                                    <div className="flex-1 flex flex-col items-center justify-center opacity-30 grayscale h-full italic">
                                        <Shield size={32} className="mb-2" />
                                        <p className="text-[10px]">No immediate threats detected</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="glass-card p-6 h-fit bg-gradient-to-br from-slate-900/40 to-slate-950/40 border-sky-500/20 shadow-[inset_0_0_20px_rgba(56,189,248,0.05)]">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-lg bg-sky-500/20 text-sky-400">
                                <Cpu size={16} />
                            </div>
                            <h3 className="text-sm font-bold text-white uppercase tracking-tighter">Twin Optimizer</h3>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed mb-4">
                            Analyzing <span className="text-white font-bold">14,282</span> logistical paths. 
                            Potential bottleneck identified in <span className="text-amber-400 font-bold">Shanghai-LA</span> corridor.
                        </p>
                        <button className="w-full py-2.5 bg-sky-500 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-sky-400 transition-all shadow-lg shadow-sky-500/20">
                            Apply Remediation
                        </button>
                    </div>
                </aside>
            </main>
        </div>
    );
};

/* --- SUB-COMPONENTS --- */

interface NavButtonProps {
    active: boolean;
    onClick: () => void;
    icon: React.ReactNode;
    label: string;
}

const NavButton: React.FC<NavButtonProps> = ({ active, onClick, icon, label }) => (
    <button 
        onClick={onClick}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] uppercase font-bold tracking-widest transition-all ${active ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
    >
        {icon} {label}
    </button>
);

const QuickStat = ({ label, value, color }: { label: string, value: string, color: string }) => (
    <div className="flex flex-col items-center">
        <span className="text-[9px] text-slate-500 uppercase tracking-[0.2em] font-mono leading-none">{label}</span>
        <span className={`text-sm font-black tracking-tight ${color}`}>{value}</span>
    </div>
);

const MiniMetric = ({ label, value, color }: { label: string, value: number, color: string }) => (
    <div>
        <div className="flex justify-between items-center text-[9px] font-bold uppercase text-slate-500 mb-1">
            <span>{label}</span>
            <span>{value.toFixed(0)}%</span>
        </div>
        <div className="flux-indicator">
            <div className={`flux-fill ${color}`} style={{ width: `${value}%` }} />
        </div>
    </div>
);

const MacroStatItem = ({ label, value, change, color = 'emerald' }: { label: string, value: string, change: string, color?: string }) => {
    const colorClasses = {
        emerald: 'text-emerald-400 bg-emerald-500/10',
        red: 'text-rose-400 bg-rose-500/10',
        amber: 'text-amber-400 bg-amber-500/10'
    };
    
    return (
        <div className="macro-card group hover:border-white/10 transition-colors">
            <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">{label}</div>
            <div className="text-lg font-black text-white">{value}</div>
            <div className={`inline-block px-1.5 py-0.5 rounded text-[8px] font-black mt-1 ${colorClasses[color as keyof typeof colorClasses]}`}>
                {change}
            </div>
        </div>
    );
};
