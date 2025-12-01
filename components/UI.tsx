import React from 'react';
import { useGameStore } from '../store';

export const UI: React.FC = () => {
  const { score, highScore, gameState, health, startGame, resetGame } = useGameStore();

  if (gameState === 'MENU') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white z-50 backdrop-blur-sm">
        <h1 className="text-6xl font-bold mb-4 text-cyan-400 tracking-wider" style={{ textShadow: '0 0 20px #00ffff' }}>TUNNEL STRIKE</h1>
        <p className="text-xl mb-8 text-gray-300">Endless 3D Tunnel Shooter</p>
        
        <div className="bg-gray-900 p-8 rounded-lg border border-cyan-500/30 shadow-2xl max-w-md w-full text-center">
            <p className="mb-6 text-sm text-cyan-200/70">
                MOUSE to Aim<br/>
                CLICK to Shoot<br/>
                Destroy red targets. Avoid collisions.
            </p>
            <button 
                onClick={startGame}
                className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded transition-all transform hover:scale-105 shadow-[0_0_15px_rgba(8,145,178,0.5)]"
            >
                START MISSION
            </button>
        </div>
      </div>
    );
  }

  if (gameState === 'GAME_OVER') {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/40 text-white z-50 backdrop-blur-md">
        <h1 className="text-6xl font-bold mb-2 text-red-500" style={{ textShadow: '0 0 20px #ff0000' }}>MISSION FAILED</h1>
        <div className="text-2xl mb-8 flex flex-col items-center gap-2">
            <span>Score: <span className="text-white font-mono">{score}</span></span>
            <span className="text-sm text-gray-400">High Score: {highScore}</span>
        </div>
        <button 
            onClick={resetGame}
            className="px-8 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded transition-all shadow-[0_0_15px_rgba(220,38,38,0.5)]"
        >
            RETRY
        </button>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* HUD Header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex flex-col">
            <span className="text-cyan-500 text-xs tracking-widest uppercase">Score</span>
            <span className="text-4xl font-mono text-white" style={{ textShadow: '0 0 10px cyan' }}>
                {score.toString().padStart(6, '0')}
            </span>
        </div>
        
        <div className="flex flex-col items-end">
            <span className="text-red-500 text-xs tracking-widest uppercase">Integrity</span>
            <div className="w-48 h-4 bg-gray-900 border border-gray-700 rounded-sm mt-1 overflow-hidden relative">
                <div 
                    className="h-full bg-red-600 transition-all duration-300 ease-out"
                    style={{ width: `${health}%` }}
                />
                <div className="absolute inset-0 bg-[url('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAAECAYAAACp8Z5+AAAAIklEQVQIW2NkQAKrVq36zwjjgzj//v37zaDHgCGIUCHgAgDbkxPW4i7C8AAAAABJRU5ErkJggg==')] opacity-30" />
            </div>
        </div>
      </div>

      {/* Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
        <div className="w-1 h-1 bg-cyan-400 rounded-full shadow-[0_0_5px_#0ff]" />
        <div className="absolute w-8 h-8 border border-cyan-500/30 rounded-full" />
        <div className="absolute w-12 h-[1px] bg-cyan-500/20" />
        <div className="absolute h-12 w-[1px] bg-cyan-500/20" />
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_50%,rgba(0,0,0,0.6)_100%)]" />
    </div>
  );
};
