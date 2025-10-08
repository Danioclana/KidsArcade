import { useEffect, useRef, useState, useCallback } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, Trophy } from "lucide-react";

interface Position {
  x: number;
  y: number;
}

interface Direction {
  x: number;
  y: number;
}

const GRID_SIZE = 20;
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;

export default function SnakeGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playHit, playSuccess } = useAudio();
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const [gameState, setGameState] = useState<"playing" | "gameOver" | "paused">("paused");
  const [score, setScore] = useState(0);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState<Direction>({ x: 1, y: 0 });

  const generateFood = useCallback(() => {
    const maxX = Math.floor(CANVAS_WIDTH / GRID_SIZE);
    const maxY = Math.floor(CANVAS_HEIGHT / GRID_SIZE);
    return {
      x: Math.floor(Math.random() * maxX),
      y: Math.floor(Math.random() * maxY)
    };
  }, []);

  const checkCollision = (head: Position, body: Position[]): boolean => {
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_WIDTH / GRID_SIZE || 
        head.y < 0 || head.y >= CANVAS_HEIGHT / GRID_SIZE) {
      return true;
    }
    
    // Self collision
    return body.some(segment => segment.x === head.x && segment.y === head.y);
  };

  const moveSnake = useCallback(() => {
    setSnake(currentSnake => {
      const newSnake = [...currentSnake];
      const head = { ...newSnake[0] };
      
      // Update direction
      setDirection(nextDirection);
      head.x += nextDirection.x;
      head.y += nextDirection.y;
      
      newSnake.unshift(head);
      
      // Check food collision
      if (head.x === food.x && head.y === food.y) {
        setScore(prev => {
          const newScore = prev + 10;
          updateScore("snake", newScore);
          return newScore;
        });
        setFood(generateFood());
        playSuccess();
      } else {
        newSnake.pop();
      }
      
      // Check collisions
      if (checkCollision(head, newSnake.slice(1))) {
        setGameState("gameOver");
        playHit();
        return currentSnake;
      }
      
      return newSnake;
    });
  }, [nextDirection, food, generateFood, playSuccess, playHit, updateScore]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    
    // Clear canvas
    ctx.fillStyle = "#1a1a1a";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw grid
    ctx.strokeStyle = "#333";
    ctx.lineWidth = 1;
    for (let x = 0; x <= CANVAS_WIDTH; x += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CANVAS_HEIGHT);
      ctx.stroke();
    }
    for (let y = 0; y <= CANVAS_HEIGHT; y += GRID_SIZE) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }
    
    // Draw snake
    snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? "#4ade80" : "#22c55e";
      ctx.fillRect(
        segment.x * GRID_SIZE + 1,
        segment.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );
      
      // Draw eyes on head
      if (index === 0) {
        ctx.fillStyle = "white";
        ctx.fillRect(segment.x * GRID_SIZE + 5, segment.y * GRID_SIZE + 4, 3, 3);
        ctx.fillRect(segment.x * GRID_SIZE + 12, segment.y * GRID_SIZE + 4, 3, 3);
        ctx.fillStyle = "black";
        ctx.fillRect(segment.x * GRID_SIZE + 6, segment.y * GRID_SIZE + 5, 1, 1);
        ctx.fillRect(segment.x * GRID_SIZE + 13, segment.y * GRID_SIZE + 5, 1, 1);
      }
    });
    
    // Draw food
    ctx.fillStyle = "#ef4444";
    ctx.fillRect(
      food.x * GRID_SIZE + 1,
      food.y * GRID_SIZE + 1,
      GRID_SIZE - 2,
      GRID_SIZE - 2
    );
    
    // Draw apple details
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(food.x * GRID_SIZE + 8, food.y * GRID_SIZE + 2, 2, 4);
  }, [snake, food]);

  // Game loop
  useEffect(() => {
    if (gameState === "playing") {
      gameLoopRef.current = setInterval(() => {
        moveSnake();
      }, 150);
    } else {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    }
    
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [gameState, moveSnake]);

  // Draw loop
  useEffect(() => {
    draw();
  }, [draw]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState !== "playing") return;
      
      switch (e.key) {
        case "ArrowUp":
        case "w":
        case "W":
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case "ArrowDown":
        case "s":
        case "S":
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case "ArrowLeft":
        case "a":
        case "A":
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case "ArrowRight":
        case "d":
        case "D":
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [direction, gameState]);

  const startGame = () => {
    setGameState("playing");
    setScore(0);
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
  };

  const resetGame = () => {
    setGameState("paused");
    setScore(0);
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <Card className="bg-white/95 shadow-xl">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <Button 
              onClick={() => setCurrentGame(null)}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold text-green-600 mb-1">🐍 Jogo da Cobrinha</h2>
              <div className="flex items-center gap-4">
                <div className="text-lg font-semibold">Pontuação: {score}</div>
                {scores.snake > 0 && (
                  <div className="flex items-center gap-1 text-yellow-600">
                    <Trophy className="h-4 w-4" />
                    <span className="text-sm">Melhor: {scores.snake}</span>
                  </div>
                )}
              </div>
            </div>
            
            <Button 
              onClick={resetGame}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reiniciar
            </Button>
          </div>

          {/* Game Canvas */}
          <div className="relative">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className="border-2 border-gray-300 rounded-lg mx-auto block"
            />
            
            {/* Game Over Overlay */}
            {gameState === "gameOver" && (
              <div className="absolute inset-0 bg-black/80 flex items-center justify-center rounded-lg">
                <div className="text-center text-white">
                  <h3 className="text-3xl font-bold mb-4">Fim de Jogo!</h3>
                  <p className="text-xl mb-6">Pontuação Final: {score}</p>
                  <Button onClick={startGame} size="lg" className="bg-green-500 hover:bg-green-600">
                    Jogar Novamente
                  </Button>
                </div>
              </div>
            )}
            
            {/* Pause Overlay */}
            {gameState === "paused" && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
                <div className="text-center text-white">
                  <h3 className="text-3xl font-bold mb-4">🐍 Pronto para Jogar?</h3>
                  <p className="text-lg mb-6">Use as setas ou WASD para controlar a cobra!</p>
                  <Button onClick={startGame} size="lg" className="bg-green-500 hover:bg-green-600">
                    Começar Jogo
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>🎯 Colete maçãs para crescer • ⚠️ Evite as paredes e seu próprio corpo</p>
            <p className="mt-1">⌨️ Use as setas do teclado ou WASD para se mover</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
