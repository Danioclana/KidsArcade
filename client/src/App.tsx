import { Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGameLibrary } from "./lib/stores/useGameLibrary";
import { useAudio } from "./lib/stores/useAudio";
import { useAchievements, GameStats } from "./lib/stores/useAchievements";
import GameMenu from "./components/GameMenu";
import SnakeGame from "./components/games/SnakeGame";
import MathGame from "./components/games/MathGame";
import MoneyGame from "./components/games/MoneyGame";
import ComputerGame from "./components/games/ComputerGame";
import MemoryGame from "./components/games/MemoryGame";
import WordGame from "./components/games/WordGame";
import ColorGame from "./components/games/ColorGame";
import AchievementNotification from "./components/AchievementNotification";
import "@fontsource/inter";

const queryClient = new QueryClient();

// Main App component
function App() {
  const { currentGame, scores } = useGameLibrary();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();
  const { checkAchievements } = useAchievements();

  // Initialize audio on app start
  useEffect(() => {
    const bgMusic = new Audio("/sounds/background.mp3");
    const hitSound = new Audio("/sounds/hit.mp3");
    const successSound = new Audio("/sounds/success.mp3");

    bgMusic.loop = true;
    bgMusic.volume = 0.3;

    setBackgroundMusic(bgMusic);
    setHitSound(hitSound);
    setSuccessSound(successSound);
  }, [setBackgroundMusic, setHitSound, setSuccessSound]);

  // Check achievements when scores change
  useEffect(() => {
    const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0);
    const highestScore = Math.max(...Object.values(scores));
    const gamesPlayed = Object.values(scores).filter(score => score > 0).length;
    
    const stats: GameStats = {
      totalGamesPlayed: gamesPlayed,
      totalScore,
      highestScore,
      gamesCompleted: {
        snake: scores.snake > 0 ? 1 : 0,
        math: scores.math > 0 ? 1 : 0,
        money: scores.money > 0 ? 1 : 0,
        computer: scores.computer > 0 ? 1 : 0,
        memory: scores.memory > 0 ? 1 : 0,
        word: scores.word > 0 ? 1 : 0,
        color: scores.color > 0 ? 1 : 0
      },
      scores
    };
    
    checkAchievements(stats);
  }, [scores, checkAchievements]);

  const renderCurrentGame = () => {
    switch (currentGame) {
      case "snake":
        return <SnakeGame />;
      case "math":
        return <MathGame />;
      case "money":
        return <MoneyGame />;
      case "computer":
        return <ComputerGame />;
      case "memory":
        return <MemoryGame />;
      case "word":
        return <WordGame />;
      case "color":
        return <ColorGame />;
      default:
        return <GameMenu />;
    }
  };

  return (
    <QueryClientProvider client={queryClient}>
      <div className="w-full h-full bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400 overflow-hidden">
        <Suspense fallback={
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-white text-2xl font-bold animate-pulse">
              Carregando jogos...
            </div>
          </div>
        }>
          {renderCurrentGame()}
          <AchievementNotification />
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

export default App;
