import React, { useMemo } from 'react';
import { useDigitalTwinStore, ScenarioNode } from '../../store/useDigitalTwinStore';
import { GitBranch, Clock, Play, Trash2, Milestone } from 'lucide-react';

export const ScenarioBrancher: React.FC = () => {
    const { scenarios, activeScenarioId, historyRootId, createScenarioBranch, jumpToScenario, deleteScenario } = useDigitalTwinStore();

    const scenarioList = useMemo(() => Object.values(scenarios), [scenarios]);

    if (scenarioList.length === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center">
                <div className="w-20 h-20 rounded-full bg-sky-500/10 flex items-center justify-center mb-6">
                    <GitBranch size={40} className="text-sky-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">No Temporal Branches Detected</h3>
                <p className="text-slate-500 text-sm max-w-md mb-8">
                    The scenario explorer allows you to capture simulation snapshots and branch off into hypothetical future timelines to test different strategies.
                </p>
                <button 
                    onClick={() => createScenarioBranch('Base Timeline')}
                    className="px-6 py-3 bg-sky-500 text-white rounded-xl font-black uppercase tracking-widest hover:bg-sky-400 transition-all shadow-lg shadow-sky-500/20 flex items-center gap-2"
                >
                    <Milestone size={18} /> Initialize Chrono-Sync
                </button>
            </div>
        );
    }

    return (
        <div className="w-full h-full p-8 flex flex-col gap-6 overflow-hidden">
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
                <div>
                    <h3 className="text-lg font-bold text-white uppercase italic tracking-tighter">Timeline Explorer</h3>
                    <p className="text-[10px] text-slate-500 font-mono">Active Scenario: {activeScenarioId?.split('-')[1] || 'None'}</p>
                </div>
                <button 
                    onClick={() => {
                        const name = prompt('Enter Branch Label:');
                        if (name) createScenarioBranch(name);
                    }}
                    className="px-4 py-2 bg-sky-500/10 text-sky-400 border border-sky-500/30 rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-sky-500 hover:text-white transition-all flex items-center gap-2"
                >
                    <GitBranch size={14} /> New Branch
                </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-2 twin-sidebar">
                {scenarioList.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()).map(node => (
                    <ScenarioCard 
                        key={node.id} 
                        node={node} 
                        isActive={activeScenarioId === node.id}
                        onJump={() => jumpToScenario(node.id)}
                        onDelete={() => deleteScenario(node.id)}
                    />
                ))}
            </div>
        </div>
    );
};

const ScenarioCard = ({ node, isActive, onJump, onDelete }: { node: ScenarioNode, isActive: boolean, onJump: () => void, onDelete: () => void }) => {
    return (
        <div className={`p-6 rounded-2xl border transition-all relative overflow-hidden group ${isActive ? 'bg-sky-500/10 border-sky-500/40 shadow-[0_0_30px_rgba(56,189,248,0.1)]' : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10'}`}>
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isActive ? 'bg-sky-500 text-white' : 'bg-white/5 text-slate-500 border border-white/10'}`}>
                        <GitBranch size={24} />
                    </div>
                    <div>
                        <h4 className="text-lg font-bold text-white leading-none mb-1">{node.label}</h4>
                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono">
                            <span className="flex items-center gap-1"><Clock size={10} /> {node.timestamp.toLocaleTimeString()}</span>
                            <span>ID: {node.id.split('-')[1]}</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    {!isActive && (
                        <button 
                            onClick={onJump}
                            className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400 hover:bg-sky-500 hover:text-white transition-all border border-sky-500/20"
                            title="Jump to snapshot"
                        >
                            <Play size={16} />
                        </button>
                    )}
                    <button 
                        onClick={onDelete}
                        className="p-2.5 rounded-lg bg-rose-500/5 text-rose-500/50 hover:bg-rose-500 hover:text-white transition-all border border-rose-500/10"
                        title="Delete branch"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
                <MiniSnapshotStat label="Risk Score" value={node.snapshot.globalRiskScore.toFixed(0)} />
                <MiniSnapshotStat label="Liquidity" value={`$${(node.snapshot.treasury / 1000000).toFixed(1)}M`} />
                <MiniSnapshotStat label="Active Events" value={node.snapshot.events.filter(e => e.status === 'active').length.toString()} />
            </div>

            {/* Decorative Connection Line */}
            {node.parentId && (
                <div className="absolute left-6 top-0 h-4 border-l-2 border-dashed border-sky-500/20 -translate-y-full" />
            )}
        </div>
    );
};

const MiniSnapshotStat = ({ label, value }: { label: string, value: string }) => (
    <div className="bg-black/20 rounded-lg p-2 border border-white/5">
        <div className="text-[8px] text-slate-500 uppercase font-black mb-0.5">{label}</div>
        <div className="text-xs font-bold text-slate-300">{value}</div>
    </div>
);
