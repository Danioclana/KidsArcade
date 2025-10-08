import { Suspense, useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useGameLibrary } from "./lib/stores/useGameLibrary";
import { useAudio } from "./lib/stores/useAudio";
import GameMenu from "./components/GameMenu";
import SnakeGame from "./components/games/SnakeGame";
import MathGame from "./components/games/MathGame";
import MoneyGame from "./components/games/MoneyGame";
import ComputerGame from "./components/games/ComputerGame";
import "@fontsource/inter";

const queryClient = new QueryClient();

// Main App component
function App() {
  const { currentGame } = useGameLibrary();
  const { setBackgroundMusic, setHitSound, setSuccessSound } = useAudio();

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
        </Suspense>
      </div>
    </QueryClientProvider>
  );
}

export default App;
