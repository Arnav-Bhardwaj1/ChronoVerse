import React, { useEffect } from 'react';
import { 
  Activity, 
  Ship, 
  Plane, 
  Truck, 
  Cpu, 
  ShieldCheck, 
  AlertTriangle, 
  Zap, 
  TrendingUp, 
  Settings, 
  Maximize2, 
  Crosshair,
  BarChart3,
  Clock,
  Navigation
} from 'lucide-react';
import { useAetherStore } from '../../store/useAetherStore';
import { useSimulationStore } from '../../store/useSimulationStore';
import { FleetMonitor } from './FleetMonitor';
import { UnitDetailPanel } from './UnitDetailPanel';
import { OptimizationConsole } from './OptimizationConsole';
import { AetherGlobeLayer } from './AetherGlobeLayer';
import './Aether.css';

export const AetherCommandCenter: React.FC = () => {
  const { metrics, commandLogs, setViewMode } = useSimulationStore();
  const { metrics: aetherMetrics, commandLogs: aetherLogs, fleetPolicy, setFleetPolicy } = useAetherStore();

  return (
    <div className="aether-root">
      {/* Header */}
      <header className="aether-glass-panel aether-header">
        <div className="aether-title">
          <div className="aether-tag">Project Aether</div>
          <h1>Autonomous Fleet Command</h1>
          <Activity className="text-blue-400" size={20} />
        </div>

        <div className="aether-metrics">
          <div className="metric-item">
            <span className="metric-label">Active Fleet</span>
            <span className="metric-value">{aetherMetrics.totalVessels}</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Avg Efficiency</span>
            <span className="metric-value">{aetherMetrics.averageEfficiency.toFixed(1)}%</span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Operational Risk</span>
            <span className="metric-value" style={{ color: aetherMetrics.operationalRisk > 50 ? '#ef4444' : '#10b981' }}>
              {aetherMetrics.operationalRisk.toFixed(0)}
            </span>
          </div>
          <div className="metric-item">
            <span className="metric-label">Fuel Index</span>
            <span className="metric-value">{(aetherMetrics.totalFuelConsumption / 1000).toFixed(2)}k L</span>
          </div>
        </div>

        <button 
          className="control-btn"
          onClick={() => useSimulationStore.getState().setViewMode('live_map')}
          title="Return to Global Map"
        >
          <Maximize2 size={18} />
        </button>
      </header>

      {/* Sidebar: Fleet List */}
      <FleetMonitor />

      {/* Main Content: Map/Globe View */}
      <main className="central-map-view aether-glass-panel">
        <AetherGlobeLayer />
        
        <div className="view-controls">
          <button className="control-btn"><Crosshair size={18} /></button>
          <button className="control-btn"><Navigation size={18} /></button>
          <button className="control-btn"><Settings size={18} /></button>
        </div>

        <div className="absolute bottom-6 left-6 p-4 bg-slate-900/80 backdrop-blur border border-white/10 rounded-lg flex gap-6 pointer-events-auto">
           <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
             <span className="text-xs font-semibold text-slate-300">Stable</span>
           </div>
           <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]"></div>
             <span className="text-xs font-semibold text-slate-300">Rerouting</span>
           </div>
           <div className="flex items-center gap-2">
             <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]"></div>
             <span className="text-xs font-semibold text-slate-300">Emergency</span>
           </div>
        </div>
      </main>

      {/* Right Panels */}
      <UnitDetailPanel />
      <OptimizationConsole />

      {/* Footer: Command Logs */}
      <footer className="aether-glass-panel" style={{ gridColumn: '2', gridRow: '3' }}>
        <div className="flex justify-between items-center mb-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <Zap size={14} className="text-yellow-400" />
            Live Command Stream
          </div>
          <BarChart3 size={14} className="text-slate-500" />
        </div>
        <div className="log-stream">
          {aetherLogs.length === 0 ? (
            <div className="text-slate-500 italic">Listening for fleet telemetry...</div>
          ) : (
            aetherLogs.map(log => (
              <div key={log.id} className="log-entry">
                <span className="log-time">[{log.timestamp.toLocaleTimeString()}]</span>
                <span className={`log-msg-${log.type}`}>{log.message}</span>
              </div>
            ))
          )}
        </div>
      </footer>
    </div>
  );
};
