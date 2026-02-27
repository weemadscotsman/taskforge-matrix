import React, { useState } from 'react';
import { QuestDifficulty, QuestPriority } from '../types';
import { forgeEpicQuest } from '../services/geminiService';
import { sfx } from '../services/audioService';

interface ForgeModalProps {
  onClose: () => void;
  onForge: (task: string, epicName: string, flavorText: string, difficulty: QuestDifficulty, priority: QuestPriority) => void;
}

export const ForgeModal: React.FC<ForgeModalProps> = ({ onClose, onForge }) => {
  const [task, setTask] = useState('');
  const [difficulty, setDifficulty] = useState<QuestDifficulty>(QuestDifficulty.MEDIUM);
  const [priority, setPriority] = useState<QuestPriority>(QuestPriority.MEDIUM);
  const [isForging, setIsForging] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim()) return;

    sfx.click();
    setIsForging(true);
    
    // AI Magic
    const { epicName, flavorText } = await forgeEpicQuest(task, difficulty, priority);
    
    onForge(task, epicName, flavorText, difficulty, priority);
    setIsForging(false);
    onClose();
  };

  const getPriorityColor = (p: QuestPriority) => {
    switch(p) {
      case QuestPriority.HIGH: return 'text-red-500 border-red-500 hover:text-red-400 hover:border-red-400';
      case QuestPriority.MEDIUM: return 'text-yellow-500 border-yellow-500 hover:text-yellow-400 hover:border-yellow-400';
      case QuestPriority.LOW: return 'text-cyan-500 border-cyan-500 hover:text-cyan-400 hover:border-cyan-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-black border-2 border-green-500 w-full max-w-md p-6 relative shadow-[0_0_20px_#0f0]">
        <button 
          onClick={() => { sfx.click(); onClose(); }}
          className="absolute top-2 right-2 text-green-700 hover:text-green-500"
        >
          [X]
        </button>
        
        <h2 className="text-2xl mb-6 text-center glow-text border-b border-green-900 pb-2">
          FORGE NEW QUEST
        </h2>

        {isForging ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-4">
            <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="animate-pulse text-green-400">ACCESSING MAINFRAME...</p>
            <p className="text-xs text-green-700">Translating mundane protocol...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm mb-1 text-green-400">MUNDANE OBJECTIVE</label>
              <input 
                type="text" 
                value={task}
                onChange={(e) => setTask(e.target.value)}
                placeholder="e.g. Do laundry"
                className="w-full bg-green-900/10 border border-green-700 p-2 text-green-300 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-400"
                autoFocus
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm mb-1 text-green-400">DIFFICULTY</label>
                <div className="flex flex-col gap-2">
                  {Object.values(QuestDifficulty).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => { sfx.hover(); setDifficulty(d); }}
                      className={`p-1 border text-xs font-bold transition-all text-left px-2 ${
                        difficulty === d 
                        ? 'bg-green-500 text-black border-green-500' 
                        : 'border-green-800 text-green-700 hover:border-green-500 hover:text-green-500'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
              
              <div>
                <label className="block text-sm mb-1 text-green-400">PRIORITY</label>
                <div className="flex flex-col gap-2">
                  {Object.values(QuestPriority).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => { sfx.hover(); setPriority(p); }}
                      className={`p-1 border text-xs font-bold transition-all text-left px-2 ${
                        priority === p 
                        ? `bg-black ${getPriorityColor(p)} border-current shadow-[0_0_5px_currentColor]`
                        : `border-green-900 text-gray-500 hover:border-green-500 hover:text-green-400`
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button 
                type="submit"
                onMouseEnter={() => sfx.hover()}
                className="w-full bg-green-700/20 border-2 border-green-500 py-3 text-lg font-bold tracking-widest hover:bg-green-500 hover:text-black transition-all duration-200 glitch-hover"
              >
                INITIALIZE
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};