import React, { useState } from 'react';
import { Ship, Plane, Truck, Cpu, Search, Filter } from 'lucide-react';
import { useAetherStore, Vessel } from '../../store/useAetherStore';

export const FleetMonitor: React.FC = () => {
  const { vessels, selectedVesselId, selectVessel } = useAetherStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredVessels = vessels.filter(v => 
    v.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getVesselIcon = (type: string) => {
    switch (type) {
      case 'CARGO_SHIP': return <Ship size={16} />;
      case 'FREIGHT_PLANE': return <Plane size={16} />;
      case 'LOGISTICS_DRONE': return <Cpu size={16} />;
      default: return <Truck size={16} />;
    }
  };

  return (
    <div className="aether-glass-panel fleet-monitor">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-400">Fleet Operations</h2>
        <div className="flex gap-2">
          <Filter size={14} className="text-slate-500 cursor-pointer hover:text-blue-400" />
        </div>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
        <input 
          type="text" 
          placeholder="Search units..." 
          className="w-full bg-slate-900/50 border border-white/5 rounded-lg py-2 pl-9 pr-4 text-xs focus:outline-none focus:border-blue-500/50 transition-colors"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="fleet-list">
        {filteredVessels.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs italic">No units match criteria</div>
        ) : (
          filteredVessels.map(vessel => (
            <div 
              key={vessel.id} 
              className={`vessel-card ${selectedVesselId === vessel.id ? 'active' : ''}`}
              onClick={() => selectVessel(vessel.id)}
            >
              <div className="vessel-info">
                <div className="flex items-center gap-3">
                  <div className={`status-indicator status-${vessel.status.toLowerCase()}`}></div>
                  <div>
                    <div className="vessel-name">{vessel.name}</div>
                    <div className="vessel-type flex items-center gap-1">
                      {getVesselIcon(vessel.type)}
                      {vessel.type.replace('_', ' ')}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-500 uppercase">{vessel.status.replace('_', ' ')}</div>
                  <div className="text-xs font-mono text-blue-400">{(vessel.progress * 100).toFixed(0)}%</div>
                </div>
              </div>
              <div className="vessel-progress-bg">
                <div 
                  className="vessel-progress-fill" 
                  style={{ 
                    width: `${vessel.progress * 100}%`,
                    backgroundColor: vessel.status === 'EMERGENCY' ? '#ef4444' : vessel.status === 'REROUTING' ? '#f59e0b' : '#3b82f6'
                  }}
                ></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
