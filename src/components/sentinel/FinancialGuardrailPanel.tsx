import React from 'react';
import { useSentinelStore } from '../../store/useSentinelStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { Coins, TrendingUp, ShieldCheck, Target, Calculator, ArrowUpRight } from 'lucide-react';

export const FinancialGuardrailPanel: React.FC = () => {
  const { activePolicy, updatePolicy, roiHistory } = useSentinelStore();
  const { treasury } = useSimulationStore();

  const currentROI = roiHistory[0] || { totalInvestment: 0, projectedLossPrevented: 0, efficiencyRatio: 0 };

  return (
    <div className="glass-panel p-6 flex flex-col gap-6 h-full">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-gold/10 border border-gold/20">
            <Coins className="text-gold" size={24} />
        </div>
        <div>
            <h3 className="text-lg font-bold text-white tracking-tight">Financial Guardrails</h3>
            <p className="text-[10px] text-secondary uppercase tracking-widest">Sentinel Capital Management</p>
        </div>
      </div>

      {/* Primary Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
            <span className="text-[10px] text-secondary uppercase font-bold">Total Capital</span>
            <span className="text-2xl font-mono font-bold text-white">${(treasury / 1000000).toFixed(2)}M</span>
            <div className="flex items-center gap-1 text-[10px] text-green mt-1">
                <ArrowUpRight size={10} /> +2.4% vs prev week
            </div>
        </div>
        <div className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
            <span className="text-[10px] text-secondary uppercase font-bold">Resilience Efficiency</span>
            <span className="text-2xl font-mono font-bold text-gold">{currentROI.efficiencyRatio.toFixed(1)}x</span>
            <p className="text-[9px] text-secondary leading-tight mt-1 truncate">ROI on mitigation actions</p>
        </div>
      </div>

      {/* ROI Gauge (Custom SVG) */}
      <div className="relative flex-1 flex flex-col items-center justify-center min-h-[180px]">
        <svg viewBox="0 0 100 60" className="w-full h-auto max-w-[240px]">
            {/* Background Arc */}
            <path 
                d="M 10 50 A 40 40 0 0 1 90 50" 
                fill="none" 
                stroke="rgba(255,255,255,0.05)" 
                strokeWidth="4" 
                strokeLinecap="round" 
            />
            {/* Progress Arc */}
            <path 
                d="M 10 50 A 40 40 0 0 1 90 50" 
                fill="none" 
                stroke="url(#roi-grad)" 
                strokeWidth="6" 
                strokeLinecap="round" 
                strokeDasharray={`${Math.min(100, (currentROI.efficiencyRatio / 5) * 100) * 1.25} 125`}
            />
            <defs>
                <linearGradient id="roi-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--accent-red)" />
                    <stop offset="50%" stopColor="var(--accent-gold)" />
                    <stop offset="100%" stopColor="var(--accent-green)" />
                </linearGradient>
            </defs>
            <text x="50" y="45" textAnchor="middle" className="fill-white font-bold" style={{ fontSize: '10px' }}>
                {currentROI.efficiencyRatio.toFixed(1)}x
            </text>
            <text x="50" y="55" textAnchor="middle" className="fill-secondary uppercase font-bold" style={{ fontSize: '4px' }}>
                Efficiency Factor
            </text>
        </svg>
      </div>

      {/* Policy Controls */}
      <div className="flex flex-col gap-4 border-t border-white/10 pt-6">
        <h4 className="text-xs font-bold uppercase tracking-widest text-secondary flex items-center gap-2">
            <ShieldCheck size={14} className="text-gold" /> Auto-Response Policy
        </h4>

        <div className="space-y-4">
            <div>
                <div className="flex justify-between text-[11px] mb-2">
                    <span className="text-white">Budget Cap per Incident</span>
                    <span className="text-gold font-mono">${(activePolicy.budgetLimit / 1000).toFixed(0)}k</span>
                </div>
                <input 
                    type="range" 
                    min="50000" 
                    max="1000000" 
                    step="50000"
                    value={activePolicy.budgetLimit}
                    onChange={(e) => updatePolicy({ budgetLimit: parseInt(e.target.value) })}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer hover:bg-white/20 accent-gold"
                />
            </div>

            <div>
                <div className="flex justify-between text-[11px] mb-2">
                    <span className="text-white">Minimum ROI Trigger</span>
                    <span className="text-gold font-mono">{activePolicy.minROITrigger.toFixed(1)}x</span>
                </div>
                <input 
                    type="range" 
                    min="1.0" 
                    max="3.0" 
                    step="0.1"
                    value={activePolicy.minROITrigger}
                    onChange={(e) => updatePolicy({ minROITrigger: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer hover:bg-white/20 accent-gold"
                />
            </div>

            <label className="flex items-center justify-between p-3 rounded-lg border border-white/5 bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
                <div className="flex items-center gap-3">
                    <Target size={18} className={activePolicy.isAutoAggressive ? 'text-gold' : 'text-secondary'} />
                    <div>
                        <div className="text-[11px] font-bold text-white">Aggressive Mitigation</div>
                        <div className="text-[9px] text-secondary">Execute actions before full confirmation</div>
                    </div>
                </div>
                <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-white/20 bg-transparent text-gold focus:ring-gold"
                    checked={activePolicy.isAutoAggressive}
                    onChange={(e) => updatePolicy({ isAutoAggressive: e.target.checked })}
                />
            </label>
        </div>
      </div>

      <div className="mt-auto p-4 rounded-lg bg-black/40 border border-white/5 flex items-center gap-3">
        <Calculator className="text-secondary" size={16} />
        <p className="text-[9px] text-secondary leading-tight italic">
            Calculated dynamic risk-weighted asset protection value based on current supply chain topography.
        </p>
      </div>
    </div>
  );
};
