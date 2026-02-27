export enum QuestDifficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  LEGENDARY = 'LEGENDARY'
}

export enum QuestPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH'
}

export interface Quest {
  id: string;
  originalTask: string;
  epicName: string;
  description?: string;
  difficulty: QuestDifficulty;
  priority: QuestPriority;
  xpReward: number;
  completed: boolean;
  createdAt: number;
  completedAt?: number;
}

export interface PlayerStats {
  level: number;
  currentXp: number;
  nextLevelXp: number;
  totalQuestsCompleted: number;
  title: string;
}

export interface AudioContextType {
  playHover: () => void;
  playClick: () => void;
  playSuccess: () => void;
  playLevelUp: () => void;
}