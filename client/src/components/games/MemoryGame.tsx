import { useState, useEffect, useMemo } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trophy, Star, Timer } from "lucide-react";

interface MemoryCard {
  id: number;
  symbol: string;
  color: string;
  isFlipped: boolean;
  isMatched: boolean;
}

type Difficulty = "easy" | "medium" | "hard";

export default function MemoryGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [score, setScore] = useState(0);
  const [gameStarted, setGameStarted] = useState(false);
  const [timer, setTimer] = useState(0);
  const [isChecking, setIsChecking] = useState(false);

  const cardSymbols = {
    easy: ["🍎", "🍌", "🍇", "🍊", "🍓", "🍑"],
    medium: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼"],
    hard: ["⚽", "🏀", "🏈", "⚾", "🎾", "🏐", "🏉", "🎱", "🏓", "🏸"]
  };

  const cardColors = {
    easy: ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400"],
    medium: ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400", "bg-orange-400", "bg-teal-400"],
    hard: ["bg-red-400", "bg-blue-400", "bg-green-400", "bg-yellow-400", "bg-purple-400", "bg-pink-400", "bg-orange-400", "bg-teal-400", "bg-indigo-400", "bg-cyan-400"]
  };

  const initializeCards = useMemo(() => {
    return () => {
      const symbols = cardSymbols[difficulty];
      const colors = cardColors[difficulty];
      const pairs: MemoryCard[] = [];
      
      symbols.forEach((symbol, index) => {
        const color = colors[index];
        pairs.push(
          { id: index * 2, symbol, color, isFlipped: false, isMatched: false },
          { id: index * 2 + 1, symbol, color, isFlipped: false, isMatched: false }
        );
      });
      
      // Shuffle cards
      return pairs.sort(() => Math.random() - 0.5);
    };
  }, [difficulty]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameStarted && matches < cardSymbols[difficulty].length) {
      interval = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameStarted, matches, difficulty]);

  const startGame = () => {
    setGameStarted(true);
    setCards(initializeCards());
    setFlippedCards([]);
    setMoves(0);
    setMatches(0);
    setScore(0);
    setTimer(0);
    setIsChecking(false);
  };

  const handleCardClick = (cardId: number) => {
    if (isChecking || flippedCards.length >= 2) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newCards = cards.map(c =>
      c.id === cardId ? { ...c, isFlipped: true } : c
    );
    setCards(newCards);

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setIsChecking(true);
      setMoves(prev => prev + 1);
      
      const [firstId, secondId] = newFlipped;
      const firstCard = newCards.find(c => c.id === firstId);
      const secondCard = newCards.find(c => c.id === secondId);

      if (firstCard && secondCard && firstCard.symbol === secondCard.symbol) {
        // Match found
        playSuccess();
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isMatched: true }
                : c
            )
          );
          setMatches(prev => {
            const newMatches = prev + 1;
            const points = 50 - timer; // Bonus for speed
            const moveBonus = Math.max(0, 100 - moves * 5);
            const totalScore = (points + moveBonus) * (difficulty === "hard" ? 2 : difficulty === "medium" ? 1.5 : 1);
            
            setScore(prevScore => {
              const newScore = Math.floor(prevScore + totalScore);
              updateScore("memory", newScore);
              return newScore;
            });
            
            return newMatches;
          });
          setFlippedCards([]);
          setIsChecking(false);
        }, 500);
      } else {
        // No match
        playHit();
        setTimeout(() => {
          setCards(prevCards =>
            prevCards.map(c =>
              c.id === firstId || c.id === secondId
                ? { ...c, isFlipped: false }
                : c
            )
          );
          setFlippedCards([]);
          setIsChecking(false);
        }, 1000);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getDifficultyLabel = (diff: Difficulty) => {
    switch (diff) {
      case "easy": return "Fácil (6 pares)";
      case "medium": return "Médio (8 pares)";
      case "hard": return "Difícil (10 pares)";
    }
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case "easy": return "from-green-400 to-green-600";
      case "medium": return "from-yellow-400 to-yellow-600";
      case "hard": return "from-red-400 to-red-600";
    }
  };

  const isGameComplete = gameStarted && matches === cardSymbols[difficulty].length;

  if (!gameStarted) {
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
              
              {scores.memory > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.memory}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-purple-600 mb-4">🧠 Jogo da Memória</h2>
              <p className="text-lg text-gray-600">
                Encontre todos os pares de cartas iguais!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => (
                <Card 
                  key={diff}
                  className={`cursor-pointer transform hover:scale-105 transition-all duration-300 ${
                    difficulty === diff ? "ring-4 ring-purple-400" : ""
                  }`}
                  onClick={() => setDifficulty(diff)}
                >
                  <CardContent className={`p-6 bg-gradient-to-br ${getDifficultyColor(diff)} text-white text-center`}>
                    <div className="text-2xl mb-2">
                      {diff === "easy" && "😊"}
                      {diff === "medium" && "🤔"}
                      {diff === "hard" && "😤"}
                    </div>
                    <h3 className="text-xl font-bold">{getDifficultyLabel(diff)}</h3>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Button 
                onClick={startGame} 
                size="lg" 
                className="bg-purple-500 hover:bg-purple-600 text-white px-8 py-4 text-xl"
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
      <Card className="bg-white/95 shadow-xl w-full max-w-4xl">
        <CardContent className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-4">
            <Button 
              onClick={() => setGameStarted(false)}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold text-purple-600">🧠 Jogo da Memória</h2>
              <div className="text-sm text-gray-600 capitalize">
                {getDifficultyLabel(difficulty)}
              </div>
            </div>
            
            <div className="text-right text-sm">
              <div className="flex items-center gap-1 font-semibold">
                <Timer className="h-4 w-4" />
                {formatTime(timer)}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="bg-blue-100 rounded p-2 text-center">
              <div className="text-xl font-bold text-blue-600">{moves}</div>
              <div className="text-xs text-blue-800">Jogadas</div>
            </div>
            <div className="bg-green-100 rounded p-2 text-center">
              <div className="text-xl font-bold text-green-600">{matches}/{cardSymbols[difficulty].length}</div>
              <div className="text-xs text-green-800">Pares</div>
            </div>
            <div className="bg-purple-100 rounded p-2 text-center">
              <div className="text-xl font-bold text-purple-600">{score}</div>
              <div className="text-xs text-purple-800">Pontos</div>
            </div>
          </div>

          {/* Game Board */}
          <div className={`grid gap-3 mb-4 ${
            difficulty === "easy" ? "grid-cols-4" : 
            difficulty === "medium" ? "grid-cols-4" : 
            "grid-cols-5"
          }`}>
            {cards.map((card) => (
              <button
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                disabled={card.isMatched || card.isFlipped || isChecking}
                className={`aspect-square rounded-lg shadow-md transform transition-all duration-300 ${
                  card.isFlipped || card.isMatched
                    ? `${card.color} scale-100`
                    : "bg-gradient-to-br from-gray-300 to-gray-400 hover:scale-105"
                } ${card.isMatched ? "opacity-50" : ""}`}
              >
                <div className="w-full h-full flex items-center justify-center text-3xl">
                  {(card.isFlipped || card.isMatched) ? card.symbol : "❓"}
                </div>
              </button>
            ))}
          </div>

          {/* Game Complete */}
          {isGameComplete && (
            <div className="bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg p-6 text-center">
              <div className="text-4xl mb-2">🎉</div>
              <h3 className="text-2xl font-bold text-purple-600 mb-2">Parabéns!</h3>
              <p className="text-gray-700 mb-1">Você completou em {moves} jogadas!</p>
              <p className="text-gray-700 mb-4">Tempo: {formatTime(timer)}</p>
              <div className="flex items-center justify-center gap-1 text-yellow-600 text-xl font-bold mb-4">
                <Star className="h-6 w-6 fill-current" />
                <span>Pontuação: {score}</span>
                <Star className="h-6 w-6 fill-current" />
              </div>
              <Button 
                onClick={startGame}
                className="bg-purple-500 hover:bg-purple-600"
                size="lg"
              >
                Jogar Novamente
              </Button>
            </div>
          )}

          <div className="mt-4 text-center text-sm text-gray-600">
            <p>💡 Memorize as cartas e encontre os pares!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
