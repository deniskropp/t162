import { create } from 'zustand';
import { GameStore } from './types';

export const useGameStore = create<GameStore>((set) => ({
  score: 0,
  highScore: 0,
  gameState: 'MENU',
  health: 100,

  startGame: () => set({ gameState: 'PLAYING', score: 0, health: 100 }),
  
  endGame: () => set((state) => ({ 
    gameState: 'GAME_OVER',
    highScore: Math.max(state.score, state.highScore)
  })),

  resetGame: () => set({ gameState: 'MENU', score: 0, health: 100 }),

  addScore: (points) => set((state) => ({ score: state.score + points })),
  
  takeDamage: (amount) => set((state) => {
    const newHealth = state.health - amount;
    if (newHealth <= 0) {
      // Trigger game over via effect or handled in component, 
      // but simpler to just set state here if we want immediate feedback
      return { health: 0 }; 
    }
    return { health: newHealth };
  }),
}));
