import React from 'react';
import { PlayerStats } from '../types';

interface StatsPanelProps {
  stats: PlayerStats;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats }) => {
  const progressPercent = Math.min(100, (stats.currentXp / stats.nextLevelXp) * 100);

  return (
    <div className="border-2 border-green-500 bg-black/80 p-4 mb-6 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-1 text-[10px] text-green-800">SYS.MONITORING</div>
      
      <div className="flex justify-between items-end mb-2">
        <div>
          <h2 className="text-2xl font-bold glow-text">{stats.title}</h2>
          <div className="text-green-400 text-sm">OPERATOR LEVEL: {stats.level}</div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-mono">{stats.currentXp} <span className="text-sm">XP</span></div>
        </div>
      </div>

      {/* XP Bar */}
      <div className="w-full h-4 border border-green-700 relative">
        <div 
          className="h-full bg-green-500 transition-all duration-1000 ease-out shadow-[0_0_10px_#0f0]"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-green-600 mt-1">
        <span>0</span>
        <span>NEXT RANK: {stats.nextLevelXp} XP</span>
      </div>
    </div>
  );
};