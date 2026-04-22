import React, { useMemo } from 'react';
import { useDigitalTwinStore } from '../../store/useDigitalTwinStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { 
    ResponsiveContainer, 
    AreaChart, 
    Area, 
    XAxis, 
    YAxis, 
    CartesianGrid, 
    Tooltip, 
    Radar, 
    RadarChart, 
    PolarGrid, 
    PolarAngleAxis, 
    PolarRadiusAxis 
} from 'recharts';
import { TrendingUp, Activity, Shield, Zap } from 'lucide-react';

export const MacroGlobalPulse: React.FC = () => {
    const { macroIndices } = useDigitalTwinStore();
    const { history, globalRiskScore } = useSimulationStore();

    // Prepare chart data from simulation history
    const chartData = useMemo(() => {
        return history.map((shot, idx) => ({
            time: idx,
            risk: shot.globalRiskScore,
            treasury: shot.treasury / 10000,
            sentiment: 90 - (shot.globalRiskScore * 0.5) + (Math.random() * 5)
        }));
    }, [history]);

    const radarData = [
        { subject: 'Reliability', A: macroIndices.systemResilience * 100, fullMark: 100 },
        { subject: 'Velocity', A: macroIndices.globalTradeVelocity * 100, fullMark: 100 },
        { subject: 'Liquidity', A: 80, fullMark: 100 },
        { subject: 'Safety', A: 100 - globalRiskScore, fullMark: 100 },
        { subject: 'Demand', A: macroIndices.consumerSentiment, fullMark: 100 },
    ];

    return (
        <div className="w-full h-full p-8 flex flex-col gap-8">
            <div className="flex justify-between items-center">
                <div>
                    <h3 className="text-xl font-bold text-white uppercase italic tracking-tighter">Macro Intelligence Pulse</h3>
                    <p className="text-[10px] text-slate-500 font-mono">Aggregated indices across 14 global simulation nodes</p>
                </div>
                <div className="flex gap-4">
                     <HeaderMetric icon={<TrendingUp size={14} />} label="VIX Index" value="24.2" color="text-rose-400" />
                     <HeaderMetric icon={<Activity size={14} />} label="Trade Vol." value={(macroIndices.globalTradeVelocity * 100).toFixed(1)} color="text-sky-400" />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-8 flex-1 min-h-0">
                {/* GLOBAL RISK PROJECTION */}
                <div className="col-span-2 glass-card p-6 flex flex-col bg-slate-900/40">
                    <div className="flex justify-between items-center mb-6">
                        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                             <Activity size={14} className="text-sky-400" /> Temporal Risk Gradient
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 font-mono uppercase">Live Feed</span>
                    </div>
                    
                    <div className="flex-1 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                                    </linearGradient>
                                    <linearGradient id="colorSentiment" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#818cf8" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#818cf8" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                <XAxis dataKey="time" hide />
                                <YAxis hide domain={[0, 120]} />
                                <Tooltip 
                                    contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', fontSize: '10px' }}
                                    itemStyle={{ color: '#e2e8f0' }}
                                />
                                <Area type="monotone" dataKey="risk" stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill="url(#colorRisk)" name="Risk Score" />
                                <Area type="monotone" dataKey="sentiment" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorSentiment)" name="Sentiment" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* SYSTEM INTEGRITY RADAR */}
                <div className="glass-card p-6 flex flex-col bg-slate-900/40">
                     <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                         <Shield size={14} className="text-emerald-400" /> Stability Vectors
                    </div>
                    <div className="flex-1 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.05)" />
                                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 9 }} />
                                <PolarRadiusAxis angle={30} domain={[0, 100]} hide />
                                <Radar
                                    name="Actual"
                                    dataKey="A"
                                    stroke="#38bdf8"
                                    fill="#38bdf8"
                                    fillOpacity={0.4}
                                />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-white/5 space-y-3">
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-500 font-bold uppercase">Average Drift</span>
                            <span className="text-emerald-400 font-mono">0.02%</span>
                        </div>
                        <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-500 font-bold uppercase">Anomaly Prob.</span>
                            <span className="text-amber-400 font-mono">14.2%</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM TICKER / DETAILS */}
            <div className="grid grid-cols-4 gap-6">
                <DetailBox icon={<Zap className="text-amber-400" size={16} />} title="Market Momentum" value="POSITIVE" detail="Demand exceeds supply capacity" />
                <DetailBox icon={<TrendingUp className="text-sky-400" size={16} />} title="Logistics Spread" value="2.4 bps" detail="Historical average +0.8 bps" />
                <DetailBox icon={<Shield className="text-emerald-400" size={16} />} title="Resilience Index" value="0.88" detail="Stable territory across nodes" />
                <DetailBox icon={<Activity className="text-rose-400" size={16} />} title="System Stress" value="MODERATE" detail="Monitoring Shanghai-LA links" />
            </div>
        </div>
    );
};

const HeaderMetric = ({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: string }) => (
    <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-xl border border-white/10">
        <div className={`p-1.5 rounded-lg bg-black/40 ${color}`}>{icon}</div>
        <div>
            <div className="text-[8px] text-slate-500 font-black uppercase mb-0.5">{label}</div>
            <div className={`text-sm font-black tracking-tight ${color}`}>{value}</div>
        </div>
    </div>
);

const DetailBox = ({ icon, title, value, detail }: { icon: React.ReactNode, title: string, value: string, detail: string }) => (
    <div className="glass-card p-4 bg-slate-900/20 group hover:border-white/10 transition-colors">
        <div className="flex items-center gap-2 mb-2">
            {icon}
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{title}</span>
        </div>
        <div className="text-sm font-black text-white mb-1 uppercase italic">{value}</div>
        <p className="text-[9px] text-slate-600 font-medium leading-tight">{detail}</p>
    </div>
);
