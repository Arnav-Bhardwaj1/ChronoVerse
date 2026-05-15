import React from 'react';
import { Globe2, Activity, Zap, ShieldAlert, Settings, Cpu, ShieldCheck, BarChart3, Navigation } from 'lucide-react';
import { useSimulationStore } from '../../store/useSimulationStore';

export const Sidebar: React.FC = () => {
  const { globalRiskScore, events, viewMode, setViewMode, isAutoResponseActive } = useSimulationStore();
  const activeEventsCount = events.filter(e => e.status === 'active').length;

  return (
    <aside className="w-64 h-full border-r flex flex-col z-40" style={{ borderColor: 'var(--border-color)', background: 'rgba(5, 8, 15, 0.8)', backdropFilter: 'blur(40px)' }}>
      <div className="p-8 border-b flex items-center gap-4 group cursor-pointer" style={{ borderColor: 'var(--border-color)' }}>
        <div className="w-10 h-10 rounded-xl bg-amber/10 border border-amber/20 flex items-center justify-center group-hover:bg-amber/20 transition-all">
          <Globe2 className="text-amber" size={24} />
        </div>
        <h1 className="text-lg tracking-tighter text-white font-black uppercase italic">ChronoVerse</h1>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar">
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-2 mt-2 ml-4 opacity-50">Simulation Hub</div>
        <SidebarItem 
          icon={<Activity size={18} />} 
          label="Live Network Map" 
          active={viewMode === 'live_map'} 
          onClick={() => setViewMode('live_map')}
        />
        <SidebarItem 
          icon={<Cpu size={18} />} 
          label="Resilience Engine" 
          active={viewMode === 'war_room'} 
          onClick={() => setViewMode('war_room')}
          pulse={isAutoResponseActive}
        />
        <SidebarItem 
          icon={<Zap size={18} className="text-sky-400" />} 
          label="Digital Twin HQ" 
          active={viewMode === 'digital_twin'} 
          onClick={() => setViewMode('digital_twin')}
        />
        <SidebarItem 
          icon={<Navigation size={18} className="text-purple-400" />} 
          label="Aether Command" 
          active={viewMode === 'aether_command'} 
          onClick={() => setViewMode('aether_command')}
        />
        
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-2 mt-6 ml-4 opacity-50">Sentinel Defense</div>
        <SidebarItem 
          icon={<ShieldCheck size={18} className="text-amber" />} 
          label="Sentinel HQ" 
          active={viewMode === 'sentinel_hq'} 
          onClick={() => setViewMode('sentinel_hq')}
        />
        <SidebarItem 
          icon={<BarChart3 size={18} className="text-cyan" />} 
          label="Strategic Analysis" 
          active={viewMode === 'sentinel_analysis'} 
          onClick={() => setViewMode('sentinel_analysis')}
        />

        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mb-2 mt-6 ml-4 opacity-50">Administrative</div>
        <SidebarItem icon={<Zap size={18} />} label="Operational Logs" />
        <SidebarItem icon={<ShieldAlert size={18} />} label="Risk Assessment" alertCount={activeEventsCount} />
      </nav>

      <div className="p-6 border-t bg-black/20" style={{ borderColor: 'var(--border-color)' }}>
        <div className="mb-6">
          <div className="flex justify-between text-[10px] mb-2 font-bold uppercase tracking-wider">
            <span className="text-slate-500">Global Entropy</span>
            <span className={globalRiskScore > 50 ? 'text-red-400' : 'text-amber'}>{globalRiskScore}%</span>
          </div>
          <div className="w-full h-1 rounded-full overflow-hidden bg-white/5 border border-white/5 p-[1px]">
             <div className="h-full rounded-full transition-all duration-700" style={{ width: `${globalRiskScore}%`, backgroundColor: globalRiskScore > 50 ? '#f87171' : '#fbbf24', boxShadow: globalRiskScore > 50 ? '0 0 10px #ef4444' : '0 0 10px #f59e0b' }} />
          </div>
        </div>
        <SidebarItem icon={<Settings size={18} />} label="System Settings" />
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
