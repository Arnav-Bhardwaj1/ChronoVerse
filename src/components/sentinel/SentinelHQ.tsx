import React, { useState, useEffect, useMemo } from 'react';
import { 
  Shield, 
  Cpu, 
  Activity, 
  Zap, 
  Target, 
  Terminal, 
  Box, 
  TrendingUp, 
  Battery, 
  ChevronRight, 
  Plus, 
  Lock,
  Unlock,
  AlertCircle,
  BarChart2,
  Maximize2,
  Search,
  Crosshair,
  UserPlus
} from 'lucide-react';
import { useTacticalStore, UNIT_BLUEPRINTS, TacticalUnit, UnitBlueprint } from '../../store/useTacticalStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { 
    Radar, 
    RadarChart, 
    PolarGrid, 
    PolarAngleAxis, 
    PolarRadiusAxis, 
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip
} from 'recharts';

/**
 * SENTINEL HQ: THE ADVANCED TACTICAL COMMAND CENTER
 * This component serves as the primary hub for managing Autonomous Tactical Units (ATUs).
 * Features: Tactical Grid, Command Console, Recruitment Portal, and Mission Telemetry.
 */
export const SentinelHQ: React.FC = () => {
    const { 
        units, 
        addUnit, 
        deployUnit, 
        recallUnit, 
        upgradeUnit, 
        selectedUnitId, 
        setSelectedUnit,
        missionLogs 
    } = useTacticalStore();
    const { locations, treasury } = useSimulationStore();
    
    // UI State
    const [isConsoleLocked, setIsConsoleLocked] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    const selectedUnit = useMemo(() => 
        units.find(u => u.id === selectedUnitId), 
    [units, selectedUnitId]);

    const filteredUnits = useMemo(() => 
        units.filter(u => u.name.toLowerCase().includes(searchQuery.toLowerCase())),
    [units, searchQuery]);

    // Statistics Memo
    const unitStats = useMemo(() => {
        const totalEnergy = units.reduce((acc, u) => acc + u.energy, 0);
        const avgEnergy = units.length > 0 ? totalEnergy / units.length : 0;
        const deployedCount = units.filter(u => u.status === 'DEPLOYED').length;
        return { avgEnergy, deployedCount };
    }, [units]);

    return (
        <div className="w-full h-full bg-[#020617] text-slate-200 flex flex-col overflow-hidden font-sans selection:bg-amber/30">
            {/* TOP COMMAND BAR */}
            <header className="h-20 border-b border-white/5 bg-slate-900/40 backdrop-blur-2xl flex items-center justify-between px-8 z-30 shrink-0">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.3)]">
                            <Shield className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">Sentinel HQ</h1>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                <span className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">Tactical Core Active // Secure-Node: 0x8F2</span>
                            </div>
                        </div>
                    </div>

                    <div className="h-10 w-px bg-white/10" />

                    <div className="hidden md:flex items-center gap-8">
                        <TopStat label="Treasury" value={`$${(treasury / 1000000).toFixed(2)}M`} color="text-amber" />
                        <TopStat label="Active ATUs" value={`${unitStats.deployedCount}/${units.length}`} color="text-cyan" />
                        <TopStat label="System Load" value={`${(unitStats.deployedCount * 12.5).toFixed(1)}%`} color="text-magenta-400" />
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex flex-col items-end font-mono">
                        <span className="text-[10px] text-slate-500 uppercase tracking-widest">Temporal Sync</span>
                        <span className="text-sm text-slate-300">{currentTime.toLocaleTimeString()}</span>
                    </div>
                    <button 
                        onClick={() => setIsConsoleLocked(!isConsoleLocked)}
                        className={`p-3 rounded-xl transition-all border border-white/10 ${isConsoleLocked ? 'bg-red-500/10 text-red-500' : 'bg-white/5 text-slate-400 hover:text-white'}`}
                    >
                        {isConsoleLocked ? <Lock size={20} /> : <Unlock size={20} />}
                    </button>
                </div>
            </header>

            {/* MAIN DASHBOARD GRID */}
            <main className="flex-1 flex overflow-hidden p-6 gap-6 bg-[radial-gradient(circle_at_top_right,_#1e1b4b_0%,_#020617_40%)]">
                
                {/* LEFT: UNIT ROSTER & RECRUITMENT */}
                <section className="w-96 flex flex-col gap-6 shrink-0">
                    {/* Unit Selector/Search */}
                    <div className="glass-panel p-5 flex flex-col gap-4 border-white/5">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Cpu size={14} className="text-amber" /> ATU Inventory
                            </h2>
                            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded border border-white/10 font-mono text-slate-500">
                                {units.length} UNITS
                            </span>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                            <input 
                                type="text" 
                                placeholder="Search by Unit-ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-black/40 border border-white/10 rounded-lg py-2 pl-10 pr-4 text-xs focus:outline-none focus:border-amber/50 placeholder:text-slate-600"
                            />
                        </div>

                        <div className="flex-1 min-h-[300px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                            {filteredUnits.length === 0 ? (
                                <div className="h-48 border border-dashed border-white/5 rounded-xl flex flex-col items-center justify-center text-center p-6 grayscale opacity-20">
                                    <Box size={32} className="mb-2" />
                                    <p className="text-xs">No active units detected. Access Recruitment Portal.</p>
                                </div>
                            ) : (
                                filteredUnits.map(unit => (
                                    <UnitCard 
                                        key={unit.id} 
                                        unit={unit} 
                                        isSelected={selectedUnitId === unit.id}
                                        onSelect={() => setSelectedUnit(unit.id)}
                                    />
                                ))
                            )}
                        </div>
                    </div>

                    {/* Recruitment Portal */}
                    <div className="flex-1 glass-panel p-5 flex flex-col border-white/5 bg-slate-900/20">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <UserPlus size={14} className="text-cyan" /> Recruitment Terminal
                            </h2>
                        </div>
                        <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar">
                            {UNIT_BLUEPRINTS.map(bp => (
                                <BlueprintRow 
                                    key={bp.type} 
                                    blueprint={bp} 
                                    onPurchase={() => addUnit(bp)} 
                                    canAfford={treasury >= bp.baseCost}
                                />
                            ))}
                        </div>
                    </div>
                </section>

                {/* CENTER: TACTICAL GRID & SELECTED UNIT CONTROL */}
                <section className="flex-1 flex flex-col gap-6">
                    {/* Tactical Command View */}
                    <div className="flex-1 glass-panel relative overflow-hidden bg-black/40 border-white/5">
                        {/* Background Grid Pattern */}
                        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(var(--accent-amber) 0.5px, transparent 0.5px)', backgroundSize: '30px 30px' }} />
                        
                        <div className="absolute top-6 left-6 z-10">
                            <h2 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-3">
                                <Crosshair size={18} className="text-amber animate-pulse" /> Global Tactical Overlay
                            </h2>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-tighter">Real-time unit distribution across network nodes</p>
                        </div>

                        {/* Interactive Grid Map Placeholder */}
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                            <div className="relative w-[300px] h-[300px]">
                                {/* Animated Rings */}
                                <div className="absolute inset-0 border border-amber/10 rounded-full animate-[spin_20s_linear_infinite]" />
                                <div className="absolute inset-10 border border-cyan/10 rounded-full animate-[spin_12s_linear_infinite_reverse]" />
                                <div className="absolute inset-20 border border-magenta-400/10 rounded-full animate-[spin_8s_linear_infinite]" />
                                
                                {/* Central Node */}
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-amber rounded-full shadow-[0_0_20px_var(--accent-amber)]" />
                                
                                {/* Unit Positions */}
                                {units.map((u, idx) => {
                                    if (u.status !== 'DEPLOYED') return null;
                                    const angle = (idx * 137.5) % 360;
                                    const dist = 60 + (idx * 20) % 80;
                                    return (
                                        <div 
                                            key={u.id}
                                            className="absolute w-2 h-2 rounded-full bg-cyan shadow-[0_0_10px_var(--accent-cyan)] transition-all duration-1000"
                                            style={{
                                                top: `calc(50% + ${Math.sin(angle * Math.PI / 180) * dist}px)`,
                                                left: `calc(50% + ${Math.cos(angle * Math.PI / 180) * dist}px)`,
                                            }}
                                        />
                                    );
                                })}
                            </div>
                        </div>

                        <div className="absolute bottom-6 right-6 flex gap-2">
                             <GridBadge label="LIVE SAT-LINK" icon={<Activity size={10} />} color="text-green-400 border-green-500/20" />
                             <GridBadge label="QUANTUM ENCRYPTED" icon={<Lock size={10} />} color="text-amber border-amber/20" />
                        </div>
                    </div>

                    {/* Unit Detailed Control */}
                    <div className="h-80 glass-panel p-6 flex gap-8 border-white/5 bg-slate-900/40 relative group overflow-hidden">
                        {selectedUnit ? (
                            <>
                                <div className="w-1/3 flex flex-col gap-4 border-r border-white/10 pr-8">
                                    <div className="flex items-center gap-4">
                                        <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 shadow-xl">
                                             <UnitIcon type={selectedUnit.type} size={32} className="text-amber" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white tracking-tight">{selectedUnit.name}</h3>
                                            <span className="text-[10px] text-slate-500 uppercase font-mono tracking-widest">{selectedUnit.id}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-2 gap-3 mt-2">
                                        <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                                            <div className="text-[9px] text-slate-500 uppercase mb-1">Status</div>
                                            <div className="flex items-center gap-2">
                                                <div className={`w-1.5 h-1.5 rounded-full ${selectedUnit.status === 'DEPLOYED' ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
                                                <span className="text-xs font-bold text-white uppercase">{selectedUnit.status}</span>
                                            </div>
                                        </div>
                                        <div className="bg-black/40 p-3 rounded-lg border border-white/5">
                                            <div className="text-[9px] text-slate-500 uppercase mb-1">Level</div>
                                            <div className="text-xs font-bold text-amber">RANK {selectedUnit.level}</div>
                                        </div>
                                    </div>

                                    <div className="mt-auto">
                                        <div className="flex justify-between text-[10px] mb-2 uppercase font-bold">
                                            <span className="text-slate-400">Power Core Level</span>
                                            <span className={selectedUnit.energy > 30 ? 'text-cyan' : 'text-red-400'}>{selectedUnit.energy.toFixed(1)}%</span>
                                        </div>
                                        <div className="h-2 bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                                            <div 
                                                className={`h-full rounded-full transition-all duration-500 ${selectedUnit.energy > 30 ? 'bg-gradient-to-r from-cyan-600 to-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]' : 'bg-red-500 animate-pulse'}`}
                                                style={{ width: `${selectedUnit.energy}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex-1 flex flex-col gap-6">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1 italic">Tactical Directive</h4>
                                            <p className="text-sm text-slate-300 font-medium">Coordinate deployment for anomaly neutralisation.</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <OperationButton 
                                                icon={<Target size={14} />} 
                                                label="Target Node" 
                                                onClick={() => {}} 
                                                disabled={selectedUnit.status === 'DEPLOYED' || isConsoleLocked}
                                                variant="cyan"
                                            />
                                            <OperationButton 
                                                icon={<TrendingUp size={14} />} 
                                                label="Overclock Systems" 
                                                onClick={() => upgradeUnit(selectedUnit.id)}
                                                disabled={isConsoleLocked || (treasury < selectedUnit.level * 100000)}
                                                variant="amber"
                                            />
                                            <OperationButton 
                                                icon={<Terminal size={14} />} 
                                                label="Recall Unit" 
                                                onClick={() => recallUnit(selectedUnit.id)}
                                                disabled={selectedUnit.status !== 'DEPLOYED' || isConsoleLocked}
                                                variant="magenta"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex-1 grid grid-cols-2 gap-6 mt-2">
                                        <div className="bg-black/20 rounded-xl border border-white/5 p-4 relative overflow-hidden">
                                             <div className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                                <Activity size={12} /> Performance Spectrum
                                             </div>
                                             <div className="h-24">
                                                <ResponsiveContainer width="100%" height="100%">
                                                    <RadarChart data={mockUnitCapabilites(selectedUnit)}>
                                                        <PolarGrid stroke="rgba(255,255,255,0.05)" />
                                                        <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 8 }} />
                                                        <Radar name="Unit" dataKey="A" stroke="var(--accent-amber)" fill="var(--accent-amber)" fillOpacity={0.4} />
                                                    </RadarChart>
                                                </ResponsiveContainer>
                                             </div>
                                        </div>
                                        <div className="bg-black/20 rounded-xl border border-white/5 p-4 flex flex-col">
                                            <div className="text-[10px] font-bold text-slate-500 uppercase mb-3 flex items-center gap-2">
                                                <Lock size={12} /> Deployment Parameters
                                            </div>
                                            <div className="space-y-3">
                                                {locations.slice(0, 3).map(loc => (
                                                    <div 
                                                        key={loc.id} 
                                                        className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer ${selectedUnit.locationId === loc.id ? 'bg-amber/10 border-amber/30' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                                                        onClick={() => deployUnit(selectedUnit.id, loc.id)}
                                                    >
                                                        <span className="text-[10px] font-bold text-slate-300 uppercase">{loc.name}</span>
                                                        <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-bold font-mono ${loc.status === 'normal' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                                            {loc.status}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <div className="w-full flex flex-col items-center justify-center grayscale opacity-10 space-y-4">
                                <Crosshair size={64} />
                                <p className="text-xl font-black uppercase tracking-[0.4em]">Awaiting Selection</p>
                            </div>
                        )}
                        {/* Decorative scanline effect */}
                        <div className="absolute top-0 left-0 w-full h-[1px] bg-white/5 animate-scan pointer-events-none" />
                    </div>
                </section>

                {/* RIGHT: LIVE TELEMETRY LOGS */}
                <section className="w-80 flex flex-col gap-6 shrink-0">
                    <div className="flex-1 glass-panel p-5 flex flex-col border-white/5 bg-slate-900/40">
                         <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                                <Target size={14} className="text-magenta-400" /> Operational Feed
                            </h2>
                            <span className="w-2 h-2 rounded-full bg-magenta-400 animate-pulse shadow-[0_0_8px_var(--accent-magenta)]" />
                        </div>

                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
                            {missionLogs.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-slate-700 italic text-[10px] text-center px-6">
                                    Awaiting initial tactical contact... Deployment required for field telemetry.
                                </div>
                            ) : (
                                missionLogs.map(log => (
                                    <div key={log.id} className="flex gap-3 animate-in slide-in-from-right duration-300">
                                        <div className={`mt-1 h-3 border-l-2 ${
                                            log.type === 'success' ? 'border-green-400' : 
                                            log.type === 'warning' ? 'border-red-400' : 'border-cyan'
                                        }`} />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-[11px] text-slate-300 font-medium leading-[1.3]">{log.message}</p>
                                            <div className="flex justify-between items-center mt-1">
                                                <span className="text-[8px] text-slate-600 font-mono italic">UNIT_REF: {log.unitId.split('-')[1]}</span>
                                                <span className="text-[8px] text-slate-600 font-mono">{log.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="glass-panel p-5 border-white/5 bg-[#020617] h-fit">
                        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Command Summary</div>
                        <div className="space-y-4">
                            <SmallStat label="Deployment Efficiency" value="84.2%" trend="+4.1%" />
                            <SmallStat label="Avg Response Time" value="2.4ms" trend="-0.8ms" />
                            <SmallStat label="Logic Mesh Stability" value="99.98%" trend="STABLE" />
                        </div>
                    </div>
                </section>
            </main>

            {/* DECORATIVE BOTTOM HUD */}
            <footer className="h-8 bg-slate-900/80 border-t border-white/5 flex items-center justify-between px-8 text-[9px] font-mono text-slate-600 uppercase tracking-widest z-30 shrink-0">
                <div className="flex gap-6">
                    <span>Kernel: Sentinel-Core-v1.4</span>
                    <span>Status: Fully Operational</span>
                    <span>Uptime: 14D:08H:22M</span>
                </div>
                <div className="flex gap-4">
                    <span className="flex items-center gap-1"><div className="w-1 h-1 bg-green-500 rounded-full" /> Link Alpha</span>
                    <span className="flex items-center gap-1 opacity-50"><div className="w-1 h-1 bg-slate-500 rounded-full" /> Link Beta (Standby)</span>
                    <span className="text-slate-400">© 2026 CHRONOVERSE CORP</span>
                </div>
            </footer>
        </div>
    );
};

/* --- SUPPORTING COMPONENTS --- */

const UnitCard = ({ unit, isSelected, onSelect }: { unit: TacticalUnit, isSelected: boolean, onSelect: () => void }) => {
    return (
        <div 
            onClick={onSelect}
            className={`p-4 rounded-xl border transition-all cursor-pointer relative overflow-hidden group ${
                isSelected 
                ? 'bg-amber/10 border-amber/40 shadow-lg shadow-amber/10' 
                : 'bg-white/5 border-white/5 hover:border-white/10 hover:bg-white/10'
            }`}
        >
            <div className="flex justify-between items-start mb-2">
                <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-amber text-black' : 'bg-white/10 text-slate-400'}`}>
                    <UnitIcon type={unit.type} size={14} />
                </div>
                <div className="flex items-center gap-1.5 font-mono">
                    <div className={`w-1.5 h-1.5 rounded-full ${unit.status === 'DEPLOYED' ? 'bg-green-500' : 'bg-slate-500'}`} />
                    <span className="text-[8px] text-slate-500 uppercase font-bold">{unit.status}</span>
                </div>
            </div>
            
            <h3 className="text-xs font-bold text-white mb-1">{unit.name}</h3>
            <div className="flex justify-between items-center text-[10px]">
                <span className="text-slate-500 uppercase font-mono tracking-tighter">LVL {unit.level} · {unit.type}</span>
                <span className={unit.energy > 30 ? 'text-cyan/70' : 'text-red-400/70'}>{unit.energy.toFixed(0)}% NRC</span>
            </div>

            {/* Compact Progress Bar */}
            <div className="mt-3 h-[2px] bg-white/5 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-1000 ${unit.energy > 30 ? 'bg-cyan/50' : 'bg-red-500/50'}`}
                    style={{ width: `${unit.energy}%` }}
                />
            </div>

            {isSelected && <div className="absolute top-0 right-0 w-8 h-8 pointer-events-none overflow-hidden">
                <div className="absolute top-0 right-0 bg-amber h-px w-[200%] rotate-45 translate-y-3" />
            </div>}
        </div>
    );
};

const BlueprintRow = ({ blueprint, onPurchase, canAfford }: { blueprint: UnitBlueprint, onPurchase: () => void, canAfford: boolean }) => (
    <div className="p-3 rounded-lg bg-black/40 border border-white/5 flex gap-4 items-center group">
        <div className="p-2.5 rounded-lg bg-slate-800/80 group-hover:bg-cyan/20 group-hover:text-cyan transition-colors">
            <UnitIcon type={blueprint.type} size={18} />
        </div>
        <div className="flex-1 min-w-0">
            <h4 className="text-[11px] font-bold text-white mb-0.5">{blueprint.name}</h4>
            <div className="text-[9px] text-slate-500 uppercase tracking-widest leading-none">${(blueprint.baseCost / 1000).toFixed(0)}k COMM.</div>
        </div>
        <button 
            onClick={onPurchase}
            disabled={!canAfford}
            className={`p-2 rounded-lg transition-all ${canAfford ? 'bg-cyan/10 text-cyan hover:bg-cyan hover:text-black shadow-lg shadow-cyan/10' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}
        >
            <Plus size={16} strokeWidth={3} />
        </button>
    </div>
);

const UnitIcon = ({ type, size, className }: { type: string, size: number, className?: string }) => {
    switch(type) {
        case 'INTERCEPTOR': return <Target size={size} className={className} />;
        case 'GUARDIAN': return <Shield size={size} className={className} />;
        case 'STABILIZER': return <TrendingUp size={size} className={className} />;
        case 'DRONE': return <Zap size={size} className={className} />;
        default: return <Box size={size} className={className} />;
    }
};

const TopStat = ({ label, value, color }: { label: string, value: string, color: string }) => (
    <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono">{label}</span>
        <span className={`text-sm font-bold tracking-tight ${color}`}>{value}</span>
    </div>
);

const SmallStat = ({ label, value, trend }: { label: string, value: string, trend: string }) => (
    <div className="flex justify-between items-end">
        <div>
            <div className="text-[9px] text-slate-500 uppercase mb-0.5">{label}</div>
            <div className="text-xs font-bold text-white">{value}</div>
        </div>
        <div className={`text-[8px] font-black ${trend.startsWith('+') ? 'text-green-400' : trend === 'STABLE' ? 'text-cyan' : 'text-red-400'}`}>
            {trend}
        </div>
    </div>
);

const GridBadge = ({ label, icon, color }: { label: string, icon: React.ReactNode, color: string }) => (
    <div className={`px-2 py-1 rounded-md bg-black/60 border flex items-center gap-1.5 text-[9px] font-black ${color}`}>
        {icon} {label}
    </div>
);

const OperationButton = ({ icon, label, onClick, disabled, variant }: { icon: any, label: string, onClick: any, disabled?: boolean, variant: 'cyan' | 'amber' | 'magenta' }) => {
    const colors = {
        cyan: 'bg-cyan/10 text-cyan hover:bg-cyan hover:text-black border-cyan/20',
        amber: 'bg-amber/10 text-amber hover:bg-amber hover:text-black border-amber/20',
        magenta: 'bg-magenta-400/10 text-magenta-400 hover:bg-magenta-400 hover:text-white border-magenta-400/20'
    };
    
    return (
        <button 
            onClick={onClick}
            disabled={disabled}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all ${disabled ? 'opacity-20 cursor-not-allowed border-white/10' : colors[variant]}`}
        >
            {icon} {label}
        </button>
    );
};

/* --- HELPER MOCK DATA --- */
const mockUnitCapabilites = (unit: TacticalUnit) => {
    const seed = unit.id.length + unit.level;
    return [
        { subject: 'Speed', A: 60 + (seed % 40), fullMark: 100 },
        { subject: 'Impact', A: 50 + ((seed*2) % 50), fullMark: 100 },
        { subject: 'Range', A: 70 + ((seed*3) % 30), fullMark: 100 },
        { subject: 'Resilience', A: 40 + ((seed*4) % 60), fullMark: 100 },
        { subject: 'Logic', A: 80 + ((seed*5) % 20), fullMark: 100 },
        { subject: 'Stealth', A: 30 + ((seed*6) % 70), fullMark: 100 },
    ];
};
