
import React, { useState, useEffect, useCallback } from 'react';
import { GameState } from './types';
import Scoreboard from './components/Scoreboard';
import GameBoard from './components/GameBoard';
import Modal from './components/Modal';

const GAME_DURATION = 30; // seconds
const MOLE_UP_TIME = 800; // ms
const MOLE_INTERVAL = 1000; // ms
const WINNING_STREAK = 5;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.Idle);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [moles, setMoles] = useState<boolean[]>(Array(9).fill(false));
  const [showStreakModal, setShowStreakModal] = useState(false);

  const startGame = () => {
    setScore(0);
    setStreak(0);
    setTimeLeft(GAME_DURATION);
    setMoles(Array(9).fill(false));
    setGameState(GameState.Playing);
  };

  const resetStreak = useCallback(() => {
    setStreak(0);
  }, []);

  const handleWhack = useCallback((index: number) => {
    if (!moles[index]) return; // already whacked or gone

    setScore(prev => prev + 10);
    setStreak(prev => prev + 1);

    // Hide mole immediately
    setMoles(prevMoles => {
      const newMoles = [...prevMoles];
      newMoles[index] = false;
      return newMoles;
    });
  }, [moles]);

  useEffect(() => {
    if (streak > 0 && streak % WINNING_STREAK === 0) {
      setShowStreakModal(true);
    }
  }, [streak]);

  // Game Timer
  useEffect(() => {
    if (gameState !== GameState.Playing) return;

    if (timeLeft <= 0) {
      setGameState(GameState.GameOver);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Mole appearance logic
  useEffect(() => {
    if (gameState !== GameState.Playing) return;

    const moleInterval = setInterval(() => {
      const availableHoles = moles.map((m, i) => m ? -1 : i).filter(i => i !== -1);
      if (availableHoles.length === 0) return;

      const randomIndex = availableHoles[Math.floor(Math.random() * availableHoles.length)];
      
      setMoles(prevMoles => {
        const newMoles = [...prevMoles];
        newMoles[randomIndex] = true;
        return newMoles;
      });

      setTimeout(() => {
        setMoles(prevMoles => {
          const newMoles = [...prevMoles];
          if (newMoles[randomIndex]) { // if mole is still up (wasn't whacked)
             newMoles[randomIndex] = false;
          }
          return newMoles;
        });
      }, MOLE_UP_TIME);

    }, MOLE_INTERVAL);

    return () => clearInterval(moleInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);
  

  const closeModal = () => {
    setShowStreakModal(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <h1 className="text-6xl md:text-8xl mb-2 text-glow font-bold tracking-widest">Michelle's Whacked</h1>
      <p className="text-xl md:text-2xl mb-8 text-green-300">// Get 5 in a row! //</p>

      {gameState === GameState.Playing || gameState === GameState.GameOver ? (
        <>
          <Scoreboard score={score} streak={streak} timeLeft={timeLeft} />
          <GameBoard 
            moles={moles} 
            onWhack={handleWhack} 
            onMiss={resetStreak} 
            disabled={gameState !== GameState.Playing} 
          />
        </>
      ) : null}

      {gameState === GameState.Idle && (
        <button
          onClick={startGame}
          className="mt-8 px-10 py-4 border-4 border-green-500 text-green-400 text-4xl hover:bg-green-500 hover:text-black focus:outline-none focus:ring-2 focus:ring-green-300 animate-pulse"
        >
          START GAME
        </button>
      )}

      {gameState === GameState.GameOver && (
        <div className="mt-8 text-center">
            <p className="text-5xl text-glow">GAME OVER</p>
            <p className="text-3xl mt-2">Final Score: {score}</p>
            <button
                onClick={startGame}
                className="mt-6 px-8 py-3 border-2 border-green-500 text-green-400 text-2xl hover:bg-green-500 hover:text-black focus:outline-none focus:ring-2 focus:ring-green-300"
                >
                PLAY AGAIN
            </button>
        </div>
      )}
      
      <Modal isOpen={showStreakModal} onClose={closeModal}>
        <p>YOU WHACKED HER!</p>
      </Modal>

      <footer className="absolute bottom-4 text-green-600 text-sm">
        A Vercel Ready Game
      </footer>
    </div>
  );
};

export default App;
