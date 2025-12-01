import * as THREE from 'three';

export type GameState = 'MENU' | 'PLAYING' | 'GAME_OVER';

export interface Bullet {
  id: string;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  active: boolean;
}

export interface Enemy {
  id: string;
  position: THREE.Vector3;
  active: boolean;
  type: 'static' | 'moving';
}

export interface GameStore {
  score: number;
  highScore: number;
  gameState: GameState;
  health: number;
  startGame: () => void;
  endGame: () => void;
  resetGame: () => void;
  addScore: (points: number) => void;
  takeDamage: (amount: number) => void;
}

export const TUNNEL_WIDTH = 10;
export const TUNNEL_HEIGHT = 8;
export const PLAYER_SPEED = 25;
export const BULLET_SPEED = 80;
export const SPAWN_DISTANCE = 150;
