import React from 'react';
import { 
  Zap, 
  Heart, 
  Package, 
  Gauge, 
  MapPin, 
  Compass,
  ArrowRightLeft,
  RotateCcw
} from 'lucide-react';
import { useAetherStore } from '../../store/useAetherStore';
import { useSimulationStore } from '../../store/useSimulationStore';

export const UnitDetailPanel: React.FC = () => {
  const { vessels, selectedVesselId, manualReroute } = useAetherStore();
  const { locations } = useSimulationStore();
  
  const vessel = vessels.find(v => v.id === selectedVesselId);

  if (!vessel) {
    return (
      <div className="aether-glass-panel unit-detail flex items-center justify-center text-slate-500 italic text-sm text-center px-10">
        Select an autonomous unit from the fleet monitor to view real-time telemetry
      </div>
    );
  }

  const source = locations.find(l => l.id === vessel.sourceId);
  const target = locations.find(l => l.id === vessel.targetId);

  return (
    <div className="aether-glass-panel unit-detail">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-xl font-bold text-white">{vessel.name}</h2>
          <p className="text-xs text-blue-400 font-mono">{vessel.id}</p>
        </div>
        <div className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
          vessel.status === 'EN_ROUTE' ? 'bg-emerald-500/20 text-emerald-400' :
          vessel.status === 'REROUTING' ? 'bg-amber-500/20 text-amber-400' :
          'bg-red-500/20 text-red-400'
        }`}>
          {vessel.status.replace('_', ' ')}
        </div>
      </div>

      <div className="space-y-4">
        {/* Navigation Info */}
        <div className="bg-white/5 border border-white/5 rounded-xl p-4">
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase mb-3">
            <Compass size={12} /> Trajectory Data
          </div>
          <div className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <div className="text-[10px] text-slate-400 uppercase">Origin</div>
              <div className="text-sm font-semibold truncate">{source?.name || 'Unknown'}</div>
            </div>
            <ArrowRightLeft size={16} className="text-slate-600 shrink-0" />
            <div className="flex-1 text-right">
              <div className="text-[10px] text-slate-400 uppercase">Destination</div>
              <div className="text-sm font-semibold truncate">{target?.name || 'Unknown'}</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <MapPin size={12} className="text-blue-400" />
            <span className="text-xs font-mono text-slate-300">
              {vessel.currentLat.toFixed(4)}°N, {vessel.currentLng.toFixed(4)}°E
            </span>
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="telemetry-grid">
          <div className="telemetry-stat">
            <div className="stat-header flex items-center gap-1"><Zap size={10} /> Fuel Reserve</div>
            <div className="stat-value text-blue-400">{vessel.telemetry.fuel.toFixed(1)}%</div>
            <div className="w-full h-1 bg-white/5 mt-2 rounded-full overflow-hidden">
               <div className="h-full bg-blue-500" style={{ width: `${vessel.telemetry.fuel}%` }}></div>
            </div>
          </div>
          <div className="telemetry-stat">
            <div className="stat-header flex items-center gap-1"><Heart size={10} /> System Health</div>
            <div className="stat-value text-emerald-400">{vessel.telemetry.health.toFixed(1)}%</div>
            <div className="w-full h-1 bg-white/5 mt-2 rounded-full overflow-hidden">
               <div className="h-full bg-emerald-500" style={{ width: `${vessel.telemetry.health}%` }}></div>
            </div>
          </div>
          <div className="telemetry-stat">
            <div className="stat-header flex items-center gap-1"><Package size={10} /> Cargo Load</div>
            <div className="stat-value text-purple-400">{vessel.telemetry.cargoLoad.toFixed(1)}%</div>
          </div>
          <div className="telemetry-stat">
            <div className="stat-header flex items-center gap-1"><Gauge size={10} /> Efficiency</div>
            <div className="stat-value text-amber-400">{(vessel.telemetry.efficiency * 100).toFixed(0)}%</div>
          </div>
        </div>

        {/* Actions */}
        <div className="pt-4 space-y-2">
          <button 
            className="w-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
            onClick={() => manualReroute(vessel.id)}
          >
            <RotateCcw size={14} /> Manual Reroute Override
          </button>
          <button className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors border border-white/5">
            Maintenance Request
          </button>
        </div>
      </div>
    </div>
  );
};
