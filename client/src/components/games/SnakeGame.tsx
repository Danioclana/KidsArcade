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

type Difficulty = "easy" | "medium" | "hard";

const GRID_SIZE = 20;
const CANVAS_WIDTH = 600;
const CANVAS_HEIGHT = 400;

const DIFFICULTY_SETTINGS = {
  easy: { speed: 150, pointsPerFood: 10, label: "Fácil" },
  medium: { speed: 100, pointsPerFood: 15, label: "Médio" },
  hard: { speed: 70, pointsPerFood: 25, label: "Difícil" }
};

export default function SnakeGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playHit, playSuccess } = useAudio();
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameLoopRef = useRef<number>();
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [gameState, setGameState] = useState<"playing" | "gameOver" | "paused" | "selectDifficulty">("selectDifficulty");
  const [score, setScore] = useState(0);
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<Direction>({ x: 1, y: 0 });
  const [nextDirection, setNextDirection] = useState<Direction>({ x: 1, y: 0 });
  const [obstacles, setObstacles] = useState<Position[]>([]);

  const generateObstacles = useCallback(() => {
    if (difficulty === "easy") return [];
    
    const obstacleCount = difficulty === "medium" ? 3 : 6;
    const newObstacles: Position[] = [];
    const maxX = Math.floor(CANVAS_WIDTH / GRID_SIZE);
    const maxY = Math.floor(CANVAS_HEIGHT / GRID_SIZE);
    
    for (let i = 0; i < obstacleCount; i++) {
      newObstacles.push({
        x: Math.floor(Math.random() * maxX),
        y: Math.floor(Math.random() * maxY)
      });
    }
    
    return newObstacles;
  }, [difficulty]);

  const generateFood = useCallback(() => {
    const maxX = Math.floor(CANVAS_WIDTH / GRID_SIZE);
    const maxY = Math.floor(CANVAS_HEIGHT / GRID_SIZE);
    
    let position: Position;
    let attempts = 0;
    
    do {
      position = {
        x: Math.floor(Math.random() * maxX),
        y: Math.floor(Math.random() * maxY)
      };
      attempts++;
    } while (
      attempts < 50 &&
      (obstacles.some(obs => obs.x === position.x && obs.y === position.y) ||
       snake.some(seg => seg.x === position.x && seg.y === position.y))
    );
    
    return position;
  }, [obstacles, snake]);

  const checkCollision = (head: Position, body: Position[]): boolean => {
    // Wall collision
    if (head.x < 0 || head.x >= CANVAS_WIDTH / GRID_SIZE || 
        head.y < 0 || head.y >= CANVAS_HEIGHT / GRID_SIZE) {
      return true;
    }
    
    // Self collision
    if (body.some(segment => segment.x === head.x && segment.y === head.y)) {
      return true;
    }
    
    // Obstacle collision
    if (obstacles.some(obs => obs.x === head.x && obs.y === head.y)) {
      return true;
    }
    
    return false;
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
        const points = DIFFICULTY_SETTINGS[difficulty].pointsPerFood;
        setScore(prev => {
          const newScore = prev + points;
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
  }, [nextDirection, food, generateFood, playSuccess, playHit, updateScore, difficulty, obstacles]);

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
    
    // Draw obstacles
    obstacles.forEach((obstacle) => {
      ctx.fillStyle = "#6B7280";
      ctx.fillRect(
        obstacle.x * GRID_SIZE + 1,
        obstacle.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );
      
      // Draw X pattern on obstacle
      ctx.strokeStyle = "#374151";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(obstacle.x * GRID_SIZE + 4, obstacle.y * GRID_SIZE + 4);
      ctx.lineTo(obstacle.x * GRID_SIZE + 16, obstacle.y * GRID_SIZE + 16);
      ctx.moveTo(obstacle.x * GRID_SIZE + 16, obstacle.y * GRID_SIZE + 4);
      ctx.lineTo(obstacle.x * GRID_SIZE + 4, obstacle.y * GRID_SIZE + 16);
      ctx.stroke();
    });
  }, [snake, food, obstacles]);

  // Game loop
  useEffect(() => {
    if (gameState === "playing") {
      const speed = DIFFICULTY_SETTINGS[difficulty].speed;
      gameLoopRef.current = setInterval(() => {
        moveSnake();
      }, speed);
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
  }, [gameState, moveSnake, difficulty]);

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
    const newObstacles = generateObstacles();
    setObstacles(newObstacles);
    setGameState("playing");
    setScore(0);
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood());
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
  };

  const selectDifficulty = (diff: Difficulty) => {
    setDifficulty(diff);
    setGameState("paused");
  };

  const resetGame = () => {
    setGameState("selectDifficulty");
    setScore(0);
    setSnake([{ x: 10, y: 10 }]);
    setFood({ x: 15, y: 15 });
    setDirection({ x: 1, y: 0 });
    setNextDirection({ x: 1, y: 0 });
    setObstacles([]);
  };

  // Difficulty Selection Screen
  if (gameState === "selectDifficulty") {
    return (
      <div className="w-full h-full flex items-center justify-center p-4">
        <Card className="bg-white/95 shadow-xl w-full max-w-2xl">
          <CardContent className="p-8">
            <div className="flex justify-between items-center mb-6">
              <Button 
                onClick={() => setCurrentGame(null)}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar
              </Button>
              
              {scores.snake > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.snake}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-green-600 mb-4">🐍 Jogo da Cobrinha</h2>
              <p className="text-lg text-gray-600">
                Escolha a dificuldade:
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => (
                <Card 
                  key={diff}
                  className={`cursor-pointer transform hover:scale-105 transition-all duration-300 ${
                    difficulty === diff ? "ring-4 ring-green-400" : ""
                  }`}
                  onClick={() => selectDifficulty(diff)}
                >
                  <CardContent className={`p-6 text-white text-center ${
                    diff === "easy" ? "bg-gradient-to-br from-green-400 to-green-600" :
                    diff === "medium" ? "bg-gradient-to-br from-yellow-400 to-yellow-600" :
                    "bg-gradient-to-br from-red-400 to-red-600"
                  }`}>
                    <div className="text-2xl mb-2">
                      {diff === "easy" && "😊"}
                      {diff === "medium" && "🤔"}
                      {diff === "hard" && "😤"}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{DIFFICULTY_SETTINGS[diff].label}</h3>
                    <p className="text-sm opacity-90 mb-2">
                      Velocidade: {diff === "easy" ? "Lenta" : diff === "medium" ? "Média" : "Rápida"}
                    </p>
                    <p className="text-sm opacity-90">
                      {diff === "easy" && "Sem obstáculos"}
                      {diff === "medium" && "3 obstáculos"}
                      {diff === "hard" && "6 obstáculos"}
                    </p>
                    <p className="text-xs mt-2 opacity-75">
                      +{DIFFICULTY_SETTINGS[diff].pointsPerFood} pontos por maçã
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Button 
                onClick={startGame} 
                size="lg" 
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-4 text-xl"
                disabled={!difficulty}
              >
                Começar Jogo
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
                <div className="text-sm text-gray-600">{DIFFICULTY_SETTINGS[difficulty].label}</div>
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
                  <p className="text-xl mb-2">Pontuação Final: {score}</p>
                  <p className="text-sm mb-6 opacity-75">Dificuldade: {DIFFICULTY_SETTINGS[difficulty].label}</p>
                  <div className="flex gap-4 justify-center">
                    <Button onClick={startGame} size="lg" className="bg-green-500 hover:bg-green-600">
                      Jogar Novamente
                    </Button>
                    <Button onClick={resetGame} size="lg" variant="outline" className="text-white border-white hover:bg-white/20">
                      Mudar Dificuldade
                    </Button>
                  </div>
                </div>
              </div>
            )}
            
            {/* Pause Overlay */}
            {gameState === "paused" && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-lg">
                <div className="text-center text-white">
                  <h3 className="text-3xl font-bold mb-4">🐍 Pronto para Jogar?</h3>
                  <p className="text-lg mb-2">Use as setas ou WASD para controlar a cobra!</p>
                  <p className="text-sm mb-6 opacity-75">Dificuldade: {DIFFICULTY_SETTINGS[difficulty].label}</p>
                  <Button onClick={startGame} size="lg" className="bg-green-500 hover:bg-green-600">
                    Começar Jogo
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="mt-4 text-center text-sm text-gray-600">
            <p>🎯 Colete maçãs para crescer • ⚠️ Evite as paredes{obstacles.length > 0 && ", obstáculos"} e seu próprio corpo</p>
            <p className="mt-1">⌨️ Use as setas do teclado ou WASD para se mover</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
