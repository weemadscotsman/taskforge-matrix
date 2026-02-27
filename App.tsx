import React, { useState, useEffect, useCallback, useMemo } from 'react';
import MatrixRain from './components/MatrixRain';
import { StatsPanel } from './components/StatsPanel';
import { ForgeModal } from './components/ForgeModal';
import { LevelUpOverlay } from './components/LevelUpOverlay';
import { QuestItem } from './components/QuestItem';
import { Quest, PlayerStats, QuestDifficulty, QuestPriority } from './types';
import { generateCompletionMessage, generateTitle } from './services/geminiService';
import { sfx } from './services/audioService';

const XP_TABLE: Record<QuestDifficulty, number> = {
  [QuestDifficulty.EASY]: 150,
  [QuestDifficulty.MEDIUM]: 300,
  [QuestDifficulty.HARD]: 600,
  [QuestDifficulty.LEGENDARY]: 1200
};

const BASE_XP_REQ = 1000;

type SortOption = 'date' | 'xp' | 'difficulty';

function App() {
  // State
  const [quests, setQuests] = useState<Quest[]>([]);
  const [player, setPlayer] = useState<PlayerStats>({
    level: 1,
    currentXp: 0,
    nextLevelXp: BASE_XP_REQ,
    totalQuestsCompleted: 0,
    title: "Script Kiddie"
  });

  const [showForge, setShowForge] = useState(false);
  const [levelUpData, setLevelUpData] = useState<{ level: number, title: string } | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Sorting & Filtering State
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  // Initialize from LocalStorage
  useEffect(() => {
    const savedQuests = localStorage.getItem('tf_quests');
    const savedPlayer = localStorage.getItem('tf_player');
    
    if (savedQuests) setQuests(JSON.parse(savedQuests));
    if (savedPlayer) setPlayer(JSON.parse(savedPlayer));
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('tf_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    localStorage.setItem('tf_player', JSON.stringify(player));
  }, [player]);

  // Handle Quest Creation
  const handleForge = (task: string, epicName: string, flavorText: string, difficulty: QuestDifficulty, priority: QuestPriority) => {
    const newQuest: Quest = {
      id: Date.now().toString(),
      originalTask: task,
      epicName,
      description: flavorText,
      difficulty,
      priority,
      xpReward: XP_TABLE[difficulty],
      completed: false,
      createdAt: Date.now()
    };
    setQuests(prev => [newQuest, ...prev]);
  };

  // Handle Quest Completion
  const completeQuest = useCallback(async (id: string) => {
    const quest = quests.find(q => q.id === id);
    if (!quest || quest.completed) return;

    sfx.success();

    // AI Flavor text
    const msg = await generateCompletionMessage(quest.epicName);
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);

    // Update Quests
    setQuests(prev => prev.map(q => 
      q.id === id ? { ...q, completed: true, completedAt: Date.now() } : q
    ));

    // Update Player Stats
    setPlayer(prev => {
      let newXp = prev.currentXp + quest.xpReward;
      let newLevel = prev.level;
      let newNextXp = prev.nextLevelXp;
      let leveledUp = false;

      // Level calculation logic (Simple geometric progression)
      while (newXp >= newNextXp) {
        newXp -= newNextXp;
        newLevel++;
        newNextXp = Math.floor(newNextXp * 1.5);
        leveledUp = true;
      }

      if (leveledUp) {
        generateTitle(newLevel).then(title => {
           setLevelUpData({ level: newLevel, title });
           setPlayer(p => ({ ...p, title }));
        });
      }

      return {
        ...prev,
        level: newLevel,
        currentXp: newXp,
        nextLevelXp: newNextXp,
        totalQuestsCompleted: prev.totalQuestsCompleted + 1,
      };
    });
  }, [quests]);

  const deleteQuest = (id: string) => {
    sfx.click();
    if (confirm('Delete this protocol permanently?')) {
      setQuests(prev => prev.filter(q => q.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const deleteSelected = () => {
    sfx.click();
    if (confirm(`PURGE ${selectedIds.size} SELECTED PROTOCOLS?`)) {
      setQuests(prev => prev.filter(q => !selectedIds.has(q.id)));
      setSelectedIds(new Set());
    }
  };

  const toggleSelection = (id: string) => {
    sfx.hover();
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleExpand = (id: string) => {
    sfx.hover();
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sortedQuests = useMemo(() => {
    return [...quests].sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;

      switch (sortBy) {
        case 'xp':
          return b.xpReward - a.xpReward;
        case 'difficulty': {
          const difficultyScore = {
            [QuestDifficulty.LEGENDARY]: 4,
            [QuestDifficulty.HARD]: 3,
            [QuestDifficulty.MEDIUM]: 2,
            [QuestDifficulty.EASY]: 1
          };
          return difficultyScore[b.difficulty] - difficultyScore[a.difficulty];
        }
        case 'date':
        default:
          return b.createdAt - a.createdAt;
      }
    });
  }, [quests, sortBy]);

  return (
    <div className="min-h-screen font-vt323 text-green-500 selection:bg-green-500 selection:text-black">
      <MatrixRain />

      {/* Main Layout */}
      <div className="container mx-auto max-w-2xl px-4 py-8 relative z-10">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-8 border-b-2 border-green-800 pb-4">
          <div>
            <h1 className="text-4xl font-bold glow-text">TASK_FORGE</h1>
            <p className="text-xs text-green-700">v2.1.0.UPDATE [MATRIX_BUILD]</p>
          </div>
          <button 
            onClick={() => {
              if(confirm('SYSTEM PURGE: Reset all data?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="text-xs text-green-900 hover:text-red-500 transition-colors"
          >
            SYS.PURGE
          </button>
        </header>

        {/* Stats */}
        <StatsPanel stats={player} />

        {/* Notification Toast */}
        {notification && (
          <div className="fixed top-20 right-4 z-50 bg-green-900/90 border border-green-400 p-4 shadow-[0_0_15px_#0f0] animate-pulse">
            <h4 className="font-bold text-white">MISSION SUCCESS</h4>
            <p className="text-green-200">{notification}</p>
          </div>
        )}

        {/* Controls */}
        <div className="mb-6 sticky top-4 z-40 space-y-2">
           <button
            onClick={() => { sfx.click(); setShowForge(true); }}
            className="w-full bg-black/80 border-2 border-green-500 py-4 text-xl font-bold glow-border hover:bg-green-500 hover:text-black transition-all duration-300 flex items-center justify-center gap-2 group"
          >
            <span>[ + ]</span>
            <span className="group-hover:tracking-widest transition-all">FORGE NEW QUEST</span>
          </button>
          
          {/* Filters & Sort Bar */}
          <div className="flex flex-wrap justify-between items-center bg-black/90 border border-green-900 p-2 gap-2 text-sm">
             <div className="flex items-center gap-2">
               <span className="text-green-700">SORT:</span>
               {(['date', 'xp', 'difficulty'] as SortOption[]).map(opt => (
                 <button
                   key={opt}
                   onClick={() => { sfx.click(); setSortBy(opt); }}
                   className={`px-2 py-1 border ${
                     sortBy === opt 
                     ? 'bg-green-900 text-green-300 border-green-500' 
                     : 'border-transparent text-green-800 hover:text-green-500'
                   }`}
                 >
                   {opt.toUpperCase()}
                 </button>
               ))}
             </div>

             {selectedIds.size > 0 && (
               <button 
                 onClick={deleteSelected}
                 className="bg-red-900/20 border border-red-800 text-red-500 px-3 py-1 hover:bg-red-500 hover:text-black transition-colors animate-pulse"
               >
                 PURGE SELECTED [{selectedIds.size}]
               </button>
             )}
          </div>
        </div>

        {/* Quest List */}
        <div className="space-y-4">
          {quests.length === 0 && (
            <div className="text-center py-10 opacity-50 border border-dashed border-green-900">
              NO ACTIVE PROTOCOLS FOUND.<br/>
              INITIATE NEW QUEST TO BEGIN.
            </div>
          )}

          {sortedQuests.map(quest => (
            <QuestItem
              key={quest.id}
              quest={quest}
              isSelected={selectedIds.has(quest.id)}
              isExpanded={expandedIds.has(quest.id)}
              onToggleSelect={toggleSelection}
              onToggleExpand={toggleExpand}
              onComplete={completeQuest}
              onDelete={deleteQuest}
            />
          ))}
        </div>
      </div>

      {/* Modals */}
      {showForge && (
        <ForgeModal 
          onClose={() => setShowForge(false)} 
          onForge={handleForge}
        />
      )}

      {levelUpData && (
        <LevelUpOverlay 
          level={levelUpData.level} 
          newTitle={levelUpData.title}
          onClose={() => setLevelUpData(null)}
        />
      )}
    </div>
  );
}

export default App;