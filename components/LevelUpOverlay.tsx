import React, { useEffect } from 'react';
import { sfx } from '../services/audioService';

interface LevelUpOverlayProps {
  level: number;
  newTitle: string;
  onClose: () => void;
}

export const LevelUpOverlay: React.FC<LevelUpOverlayProps> = ({ level, newTitle, onClose }) => {
  useEffect(() => {
    sfx.levelUp();
  }, []);

  return (
    <div 
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 cursor-pointer"
      onClick={onClose}
    >
      <div className="text-center animate-bounce">
        <h1 className="text-6xl md:text-8xl font-bold text-green-500 glow-text mb-4">
          SYSTEM UPGRADE
        </h1>
        <div className="text-2xl md:text-4xl text-green-300 mb-8">
          ACCESS LEVEL {level} GRANTED
        </div>
        <div className="inline-block border-4 border-green-500 p-6 bg-green-900/20 transform rotate-1">
          <p className="text-sm text-green-400 uppercase tracking-widest mb-2">New Designation</p>
          <p className="text-4xl md:text-6xl font-bold text-white glow-text">{newTitle}</p>
        </div>
      </div>
      <div className="mt-12 text-green-600 animate-pulse">
        [ CLICK ANYWHERE TO REBOOT ]
      </div>
    </div>
  );
};