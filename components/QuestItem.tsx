import React from 'react';
import { Quest, QuestPriority } from '../types';
import { sfx } from '../services/audioService';

interface QuestItemProps {
  quest: Quest;
  isSelected: boolean;
  isExpanded: boolean;
  onToggleSelect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

export const QuestItem: React.FC<QuestItemProps> = ({
  quest,
  isSelected,
  isExpanded,
  onToggleSelect,
  onToggleExpand,
  onComplete,
  onDelete
}) => {
  const getPriorityStyle = (p: QuestPriority) => {
    switch (p) {
      case QuestPriority.HIGH: return { color: '#ef4444', borderColor: '#ef4444' }; // Red-500
      case QuestPriority.MEDIUM: return { color: '#eab308', borderColor: '#eab308' }; // Yellow-500
      case QuestPriority.LOW: return { color: '#06b6d4', borderColor: '#06b6d4' }; // Cyan-500
      default: return { color: '#22c55e', borderColor: '#22c55e' };
    }
  };

  const priorityStyle = getPriorityStyle(quest.priority);

  return (
    <div
      onClick={() => onToggleExpand(quest.id)}
      className={`relative border transition-all duration-300 cursor-pointer group ${
        quest.completed
          ? 'border-green-900 bg-green-900/10 opacity-60 grayscale-[0.5]'
          : `bg-black/60 hover:shadow-[0_0_10px_rgba(34,197,94,0.3)] ${isSelected ? 'border-green-400 bg-green-900/20' : 'border-green-600'}`
      }`}
    >
      <div className="p-4 flex items-start gap-4">
        {/* Selection Checkbox */}
        <div 
          onClick={(e) => { e.stopPropagation(); onToggleSelect(quest.id); }}
          className="mt-2 cursor-pointer"
        >
          <div className={`w-4 h-4 border border-green-700 flex items-center justify-center ${isSelected ? 'bg-green-500/20' : ''}`}>
             {isSelected && <div className="w-2 h-2 bg-green-500"></div>}
          </div>
        </div>

        {/* Completion Checkbox */}
        <button
          onClick={(e) => { e.stopPropagation(); onComplete(quest.id); }}
          disabled={quest.completed}
          onMouseEnter={() => !quest.completed && sfx.hover()}
          className={`mt-1 w-6 h-6 border-2 flex items-center justify-center shrink-0 transition-colors ${
            quest.completed
              ? 'bg-green-500 border-green-500 text-black'
              : 'border-green-500 hover:bg-green-500/20'
          }`}
        >
          {quest.completed && '✓'}
        </button>

        <div className="flex-1">
          <div className="flex justify-between items-start">
            <h3 className={`text-xl font-bold ${quest.completed ? 'line-through text-green-800' : 'glow-text'}`}>
              {quest.epicName}
            </h3>
            <span className="text-xs border border-green-800 px-1 ml-2 text-green-700 whitespace-nowrap">
              {quest.xpReward} XP
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1 mb-1">
             <span 
               className="text-[10px] px-1 border font-mono tracking-wider"
               style={priorityStyle}
             >
               {quest.priority}
             </span>
             <p className="text-sm text-green-400 font-sans tracking-wide truncate">
               {quest.description}
             </p>
          </div>

          {!isExpanded && (
             <div className="flex justify-between items-center mt-2 text-xs text-green-700 font-mono">
               <span>[{quest.difficulty}]</span>
               <span className="opacity-50 group-hover:opacity-100 transition-opacity">v EXPAND v</span>
             </div>
          )}
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="px-4 pb-4 pt-0 border-t border-green-900/50 mt-2 bg-black/40">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 text-xs font-mono text-green-600">
              <div>
                <span className="block text-green-800 uppercase">Original Protocol</span>
                <span className="text-green-400">{quest.originalTask}</span>
              </div>
              <div>
                <span className="block text-green-800 uppercase">Timeline</span>
                <div>INIT: {new Date(quest.createdAt).toLocaleString()}</div>
                {quest.completedAt && (
                   <div className="text-green-400">SYNC: {new Date(quest.completedAt).toLocaleString()}</div>
                )}
              </div>
           </div>
           
           <div className="mt-4 flex justify-end">
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(quest.id); }}
                className="text-xs border border-red-900 text-red-900 hover:text-red-500 hover:border-red-500 px-2 py-1 transition-colors uppercase"
              >
                [ Delete Protocol ]
              </button>
           </div>
        </div>
      )}
    </div>
  );
};