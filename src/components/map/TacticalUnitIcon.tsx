import React from 'react';
import { Target, Shield, TrendingUp, Zap } from 'lucide-react';
import { UnitType } from '../../store/useTacticalStore';

interface TacticalUnitIconProps {
  type: UnitType;
  status: string;
  energy: number;
}

export const TacticalUnitIcon: React.FC<TacticalUnitIconProps> = ({ type, status, energy }) => {
  const isDeployed = status === 'DEPLOYED';
  
  const getIcon = () => {
    switch(type) {
      case 'INTERCEPTOR': return <Target size={14} />;
      case 'GUARDIAN': return <Shield size={14} />;
      case 'STABILIZER': return <TrendingUp size={14} />;
      case 'DRONE': return <Zap size={14} />;
      default: return null;
    }
  };

  return (
    <div className="relative group cursor-pointer pointer-events-auto">
      {/* Pulse Effect */}
      {isDeployed && (
        <div className="absolute inset-0 rounded-full animate-ping bg-cyan-400 opacity-20" />
      )}
      
      {/* Main Hex/Icon Container */}
      <div className={`p-1.5 rounded-lg border flex items-center justify-center transition-all bg-slate-900 shadow-xl ${
        isDeployed 
        ? 'border-cyan-400/50 text-cyan-400' 
        : 'border-slate-700/50 text-slate-500'
      }`}>
        {getIcon()}
      </div>

      {/* Energy Sector Overlay (Mini) */}
      <div className="absolute -bottom-1 -left-1 w-2.5 h-2.5 rounded-full border border-black bg-black/80 flex items-center justify-center">
         <div 
           className="w-1.5 h-1.5 rounded-full" 
           style={{ 
             backgroundColor: energy > 30 ? 'var(--accent-cyan)' : 'var(--accent-red)',
             opacity: energy / 100 
           }} 
         />
      </div>

      {/* Hover Info */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded bg-black/90 border border-white/10 text-[8px] text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 pointer-events-none">
        <span className="font-bold tracking-widest">{type}</span>
        <div className="flex gap-1 mt-0.5">
           <div className="h-0.5 bg-cyan-500 rounded-full" style={{ width: `${energy}%` }} />
        </div>
      </div>
    </div>
  );
};
