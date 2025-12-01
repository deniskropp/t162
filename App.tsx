import React, { Suspense } from 'react';
import { GameScene } from './components/GameScene';
import { UI } from './components/UI';

const App: React.FC = () => {
  return (
    <div className="relative w-full h-full bg-black overflow-hidden font-sans">
      <Suspense fallback={<div className="text-white text-center mt-20">Loading Systems...</div>}>
        <GameScene />
      </Suspense>
      <UI />
    </div>
  );
};

export default App;
