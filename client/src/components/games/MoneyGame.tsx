import { useEffect, useState } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Trophy, Coins, CheckCircle, XCircle } from "lucide-react";

type GameMode = "count" | "change" | "sum";

interface CountingChallenge {
  coins: Array<{ value: number; count: number; symbol: string; color: string }>;
  total: number;
}

interface ChangeChallenge {
  price: number;
  paid: number;
  change: number;
}

interface MoneyChallenge {
  mode: GameMode;
  counting?: CountingChallenge;
  change?: ChangeChallenge;
}

export default function MoneyGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<MoneyChallenge | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameStarted, setGameStarted] = useState(false);

  const coinTypes = [
    { value: 0.05, symbol: "5¢", color: "bg-orange-300", name: "5 centavos" },
    { value: 0.10, symbol: "10¢", color: "bg-yellow-300", name: "10 centavos" },
    { value: 0.25, symbol: "25¢", color: "bg-gray-300", name: "25 centavos" },
    { value: 0.50, symbol: "50¢", color: "bg-blue-300", name: "50 centavos" },
    { value: 1.00, symbol: "R$1", color: "bg-green-300", name: "1 real" }
  ];

  const noteTypes = [
    { value: 2.00, symbol: "R$2", color: "bg-blue-500", name: "2 reais" },
    { value: 5.00, symbol: "R$5", color: "bg-purple-500", name: "5 reais" },
    { value: 10.00, symbol: "R$10", color: "bg-red-500", name: "10 reais" },
    { value: 20.00, symbol: "R$20", color: "bg-yellow-500", name: "20 reais" }
  ];

  const generateCountingChallenge = (): CountingChallenge => {
    const selectedCoins = [...coinTypes, ...noteTypes.slice(0, 2)]; // Include small notes
    const challenge: CountingChallenge = {
      coins: [],
      total: 0
    };

    // Generate 2-5 different coin/note types
    const numTypes = Math.floor(Math.random() * 4) + 2;
    const shuffled = [...selectedCoins].sort(() => Math.random() - 0.5);
    
    for (let i = 0; i < numTypes; i++) {
      const coin = shuffled[i];
      const count = Math.floor(Math.random() * 5) + 1; // 1-5 of each type
      
      challenge.coins.push({
        value: coin.value,
        count,
        symbol: coin.symbol,
        color: coin.color
      });
      
      challenge.total += coin.value * count;
    }

    // Round to 2 decimal places
    challenge.total = Math.round(challenge.total * 100) / 100;
    
    return challenge;
  };

  const generateChangeChallenge = (): ChangeChallenge => {
    const price = Math.round((Math.random() * 15 + 1) * 100) / 100; // R$1.00 to R$15.00
    const paidOptions = [5, 10, 20]; // Common bill values
    const paid = paidOptions[Math.floor(Math.random() * paidOptions.length)];
    
    if (paid <= price) {
      // Retry with higher payment
      return generateChangeChallenge();
    }
    
    const change = Math.round((paid - price) * 100) / 100;
    
    return { price, paid, change };
  };

  const generateChallenge = (): MoneyChallenge => {
    if (!gameMode) return { mode: "count" };
    
    switch (gameMode) {
      case "count":
        return { mode: "count", counting: generateCountingChallenge() };
      case "change":
        return { mode: "change", change: generateChangeChallenge() };
      case "sum":
        return { mode: "count", counting: generateCountingChallenge() };
    }
  };

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameStarted(true);
    setScore(0);
    setQuestionsAnswered(0);
    setFeedback(null);
    setUserAnswer("");
    setCurrentChallenge(generateChallenge());
  };

  const checkAnswer = () => {
    if (!currentChallenge || userAnswer === "") return;
    
    let correctAnswer = 0;
    
    if (currentChallenge.mode === "count" && currentChallenge.counting) {
      correctAnswer = currentChallenge.counting.total;
    } else if (currentChallenge.mode === "change" && currentChallenge.change) {
      correctAnswer = currentChallenge.change.change;
    }
    
    const userValue = parseFloat(userAnswer);
    const isCorrect = Math.abs(userValue - correctAnswer) < 0.01; // Allow for small floating point differences
    
    if (isCorrect) {
      const points = 15;
      setScore(prev => {
        const newScore = prev + points;
        updateScore("money", newScore);
        return newScore;
      });
      setFeedback("correct");
      playSuccess();
    } else {
      setFeedback("wrong");
      playHit();
    }
    
    setQuestionsAnswered(prev => prev + 1);
    
    // Show feedback then generate new challenge
    setTimeout(() => {
      setFeedback(null);
      setUserAnswer("");
      setCurrentChallenge(generateChallenge());
    }, 2000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      checkAnswer();
    }
  };

  const formatMoney = (value: number) => {
    return `R$ ${value.toFixed(2).replace(".", ",")}`;
  };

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
              
              {scores.money > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.money}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-green-600 mb-4">💰 Aprendendo Dinheiro</h2>
              <p className="text-lg text-gray-600">
                Escolha um modo de jogo para aprender sobre dinheiro!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card 
                className="cursor-pointer transform hover:scale-105 transition-all duration-300"
                onClick={() => startGame("count")}
              >
                <CardContent className="p-6 bg-gradient-to-br from-green-400 to-green-600 text-white text-center">
                  <div className="text-4xl mb-4">🪙</div>
                  <h3 className="text-xl font-bold mb-2">Contar Moedas</h3>
                  <p className="text-sm opacity-90">
                    Some o valor total das moedas e notas apresentadas
                  </p>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer transform hover:scale-105 transition-all duration-300"
                onClick={() => startGame("change")}
              >
                <CardContent className="p-6 bg-gradient-to-br from-yellow-400 to-yellow-600 text-white text-center">
                  <div className="text-4xl mb-4">💳</div>
                  <h3 className="text-xl font-bold mb-2">Calcular Troco</h3>
                  <p className="text-sm opacity-90">
                    Calcule quanto de troco deve ser dado
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="text-center text-sm text-gray-600">
              <p>💡 Aprenda a lidar com dinheiro de forma divertida e educativa!</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getCorrectAnswer = () => {
    if (currentChallenge?.mode === "count" && currentChallenge.counting) {
      return formatMoney(currentChallenge.counting.total);
    } else if (currentChallenge?.mode === "change" && currentChallenge.change) {
      return formatMoney(currentChallenge.change.change);
    }
    return "";
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <Card className="bg-white/95 shadow-xl w-full max-w-3xl">
        <CardContent className="p-8">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <Button 
              onClick={() => setGameStarted(false)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold text-green-600 flex items-center gap-2">
                <Coins className="h-6 w-6" />
                Aprendendo Dinheiro
              </h2>
              <div className="text-sm text-gray-600">
                Modo: {gameMode === "count" ? "Contar Moedas" : "Calcular Troco"}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-semibold">Pontuação: {score}</div>
              <div className="text-sm text-gray-600">Perguntas: {questionsAnswered}</div>
            </div>
          </div>

          {/* Challenge Display */}
          {currentChallenge && (
            <div className="mb-8">
              {currentChallenge.mode === "count" && currentChallenge.counting && (
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">
                    💰 Quanto dinheiro há no total?
                  </h3>
                  
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-6">
                    {currentChallenge.counting.coins.map((coin, index) => (
                      <div key={index} className="text-center">
                        <div className={`${coin.color} rounded-lg p-4 mb-2 shadow-md`}>
                          <div className="text-2xl font-bold text-white mb-2">
                            {coin.symbol}
                          </div>
                          <div className="text-sm text-white/90">
                            × {coin.count}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentChallenge.mode === "change" && currentChallenge.change && (
                <div className="text-center">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">
                    💳 Calcule o Troco
                  </h3>
                  
                  <div className="bg-gray-100 rounded-lg p-6 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Preço do Produto</div>
                        <div className="text-2xl font-bold text-red-600">
                          {formatMoney(currentChallenge.change.price)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Valor Pago</div>
                        <div className="text-2xl font-bold text-green-600">
                          {formatMoney(currentChallenge.change.paid)}
                        </div>
                      </div>
                      <div>
                        <div className="text-sm text-gray-600 mb-1">Troco = ?</div>
                        <div className="text-2xl font-bold text-blue-600">
                          ?
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Answer Input */}
              {feedback === null ? (
                <div className="flex items-center justify-center gap-4 mb-6">
                  <div className="text-2xl font-bold">R$</div>
                  <Input
                    type="number"
                    step="0.01"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="text-center text-2xl font-bold w-40"
                    placeholder="0,00"
                    autoFocus
                  />
                  <Button 
                    onClick={checkAnswer}
                    disabled={userAnswer === ""}
                    size="lg"
                    className="bg-green-500 hover:bg-green-600"
                  >
                    Verificar
                  </Button>
                </div>
              ) : (
                <div className="text-center mb-6">
                  {feedback === "correct" ? (
                    <div className="text-green-600 text-3xl font-bold flex items-center justify-center gap-2">
                      <CheckCircle className="h-8 w-8" />
                      Correto! 🎉
                    </div>
                  ) : (
                    <div className="text-red-600 text-2xl font-bold flex items-center justify-center gap-2">
                      <XCircle className="h-6 w-6" />
                      Resposta correta: {getCorrectAnswer()}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="text-center text-sm text-gray-600">
            <p>💡 Use vírgula ou ponto para separar os centavos (ex: 2,50 ou 2.50)</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
