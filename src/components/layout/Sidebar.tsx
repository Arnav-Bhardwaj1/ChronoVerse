import React from 'react';
import { Globe2, Activity, Zap, ShieldAlert, Settings, Cpu, ShieldCheck, BarChart3 } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const Sidebar: React.FC = () => {
  const { globalRiskScore, events, viewMode, setViewMode, isAutoResponseActive } = useSimulationStore();
  const activeEventsCount = events.filter(e => e.status === 'active').length;

  return (
    <aside className="w-64 h-full border-r flex flex-col" style={{ borderColor: 'var(--border-color)', background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(20px)' }}>
      <div className="p-6 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-color)' }}>
        <Globe2 className="text-amber" size={28} />
        <h1 className="text-xl tracking-wider text-amber font-bold">ChronoVerse</h1>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-2">
        <div className="text-[10px] text-secondary font-bold uppercase tracking-wider mb-1 ml-2 opacity-50">Simulation</div>
        <SidebarItem 
          icon={<Activity size={20} />} 
          label="Live Map" 
          active={viewMode === 'live_map'} 
          onClick={() => setViewMode('live_map')}
        />
        <SidebarItem 
          icon={<Cpu size={20} />} 
          label="Resilience Engine" 
          active={viewMode === 'war_room'} 
          onClick={() => setViewMode('war_room')}
          pulse={isAutoResponseActive}
        />
        
        <div className="text-[10px] text-secondary font-bold uppercase tracking-wider mb-1 mt-4 ml-2 opacity-50">Sentinel Core</div>
        <SidebarItem 
          icon={<ShieldCheck size={20} className="text-gold" />} 
          label="Sentinel HQ" 
          active={viewMode === 'sentinel_hq'} 
          onClick={() => setViewMode('sentinel_hq')}
        />
        <SidebarItem 
          icon={<BarChart3 size={20} className="text-cyan" />} 
          label="Strategic Analysis" 
          active={viewMode === 'sentinel_analysis'} 
          onClick={() => setViewMode('sentinel_analysis')}
        />

        <div className="text-[10px] text-secondary font-bold uppercase tracking-wider mb-1 mt-4 ml-2 opacity-50">Operations</div>
        <SidebarItem icon={<Zap size={20} />} label="Simulations" />
        <SidebarItem icon={<ShieldAlert size={20} />} label="Risk Analysis" alertCount={activeEventsCount} />
      </nav>

      <div className="p-6 border-t" style={{ borderColor: 'var(--border-color)' }}>
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-secondary">Global Risk</span>
            <span className={globalRiskScore > 50 ? 'text-red' : 'text-amber'}>{globalRiskScore}/100</span>
          </div>
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
             <div className="h-full" style={{ width: `${globalRiskScore}%`, backgroundColor: globalRiskScore > 50 ? 'var(--accent-red)' : 'var(--accent-amber)', transition: 'width 0.5s ease' }} />
          </div>
        </div>
        <SidebarItem icon={<Settings size={20} />} label="Settings" />
      </div>
    </aside>
  );
};

const SidebarItem = ({ 
  icon, 
  label, 
  active = false, 
  alertCount = 0, 
  onClick,
  pulse = false 
}: { 
  icon: React.ReactNode, 
  label: string, 
  active?: boolean, 
  alertCount?: number,
  onClick?: () => void,
  pulse?: boolean
}) => (
  <button 
    onClick={onClick}
    className={`flex items-center justify-between w-full p-3 rounded-lg transition-all cursor-pointer border-none bg-transparent ${active ? 'text-amber' : 'text-secondary hover:text-white'} ${pulse ? 'animate-pulse' : ''}`} 
    style={{ backgroundColor: active ? 'rgba(245, 158, 11, 0.1)' : 'transparent' }}
  >
    <div className="flex items-center gap-3">
      {icon}
      <span className="font-medium text-sm">{label}</span>
    </div>
    {alertCount > 0 && (
      <span className="text-white text-[10px] font-bold px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--accent-red)' }}>{alertCount}</span>
    )}
  </button>
);
