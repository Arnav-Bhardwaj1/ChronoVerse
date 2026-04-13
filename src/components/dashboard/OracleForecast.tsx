import React, { useEffect } from 'react';
import { useSimulationStore } from '../../store/useSimulationStore';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { BrainCircuit, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const OracleForecast: React.FC = () => {
  const { forecast, runMonteCarlo, globalRiskScore } = useSimulationStore();

  useEffect(() => {
    // Run initial forecast
    runMonteCarlo();
  }, [runMonteCarlo, globalRiskScore]);

  if (!forecast) return null;

  const chartData = [
    { name: 'Current', risk: globalRiskScore, upper: globalRiskScore, lower: globalRiskScore },
    { name: 'T+10', risk: forecast.meanRisk * 0.4, upper: forecast.worstCaseRisk * 0.4, lower: forecast.bestCaseRisk * 0.4 },
    { name: 'T+20', risk: forecast.meanRisk * 0.7, upper: forecast.worstCaseRisk * 0.7, lower: forecast.bestCaseRisk * 0.7 },
    { name: 'T+30', risk: forecast.meanRisk, upper: forecast.worstCaseRisk, lower: forecast.bestCaseRisk }
  ];

  const getRiskLevel = (prob: number) => {
    if (prob > 0.7) return { text: 'CRITICAL', color: 'text-red', bg: 'bg-red/10' };
    if (prob > 0.3) return { text: 'ELEVATED', color: 'text-amber', bg: 'bg-amber/10' };
    return { text: 'STABLE', color: 'text-green', bg: 'bg-green/10' };
  };

  const riskLevel = getRiskLevel(forecast.insolvencyProbability);

  return (
    <div className="glass-panel p-5 mt-4 border-t-2 border-t-primary bg-primary/5">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <BrainCircuit size={18} className="text-primary" />
          <h2 className="text-sm font-bold uppercase tracking-widest text-white">Chrono-Oracle</h2>
        </div>
        <button 
          onClick={runMonteCarlo}
          className="p-1.5 rounded hover:bg-white/10 text-secondary hover:text-white transition-all"
          title="Recalculate Projections"
        >
          <TrendingUp size={14} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className={`p-3 rounded border border-white/5 ${riskLevel.bg}`}>
          <div className="text-[10px] text-secondary uppercase font-bold mb-1">Insolvency Risk</div>
          <div className={`text-xl font-bold font-mono ${riskLevel.color}`}>
            {(forecast.insolvencyProbability * 100).toFixed(0)}%
          </div>
        </div>
        <div className="p-3 rounded border border-white/5 bg-black/20">
          <div className="text-[10px] text-secondary uppercase font-bold mb-1">Projected Risk</div>
          <div className="text-xl font-bold font-mono text-white">
            {forecast.meanRisk.toFixed(0)}
          </div>
        </div>
      </div>

      <div className="h-40 w-full mb-4 opacity-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <XAxis dataKey="name" hide />
            <YAxis hide domain={[0, 100]} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(148,163,184,0.1)', fontSize: '10px' }}
              itemStyle={{ color: '#fff' }}
            />
            <Line type="monotone" dataKey="upper" stroke="#ef4444" strokeDasharray="3 3" dot={false} strokeWidth={1} />
            <Line type="monotone" dataKey="risk" stroke="#3b82f6" dot={{ r: 2 }} strokeWidth={2} />
            <Line type="monotone" dataKey="lower" stroke="#10b981" strokeDasharray="3 3" dot={false} strokeWidth={1} />
            <ReferenceLine y={80} stroke="#ef4444" strokeDasharray="5 5" label={{ position: 'right', value: 'FAILURE', fill: '#ef4444', fontSize: 8 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-start gap-2 text-[10px]">
            {forecast.insolvencyProbability > 0.5 ? (
                <AlertTriangle size={12} className="text-red mt-0.5 shrink-0" />
            ) : (
                <CheckCircle2 size={12} className="text-green mt-0.5 shrink-0" />
            )}
            <p className="text-secondary leading-relaxed">
                {forecast.insolvencyProbability > 0.5 
                    ? `Warning: Current strategies yield a ${ (forecast.insolvencyProbability * 100).toFixed(0) }% failure rate within ${forecast.timeHorizonDays} cycles.`
                    : `System status nominal. Predictive models suggest high recovery probability across most branching scenarios.`
                }
            </p>
        </div>
      </div>
    </div>
  );
};
