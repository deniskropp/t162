import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { PointerLockControls, Stars } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Tunnel } from './Tunnel';
import { WorldLogic } from './WorldLogic';
import { useGameStore } from '../store';

export const GameScene: React.FC = () => {
  const { gameState, endGame } = useGameStore();

  return (
    <Canvas
      camera={{ fov: 75, near: 0.1, far: 300, position: [0, 0, 0] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={['#000000']} />
      <fog attach="fog" args={['#000000', 20, 100]} />
      
      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="blue" />

      {/* Game Components */}
      <Tunnel />
      <WorldLogic />
      
      {/* Visuals */}
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      
      {/* Post Processing */}
      <EffectComposer disableNormalPass>
        <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} radius={0.5} />
      </EffectComposer>

      {/* Controls */}
      {gameState === 'PLAYING' && (
        <PointerLockControls 
            selector="#root" // Lock whenever clicking root if playing
        />
      )}
    </Canvas>
  );
};