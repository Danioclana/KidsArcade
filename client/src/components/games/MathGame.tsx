import { useEffect, useState } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Trophy, Star, CheckCircle, XCircle } from "lucide-react";

interface Question {
  num1: number;
  num2: number;
  operation: "+" | "-" | "*";
  answer: number;
}

type Difficulty = "easy" | "medium" | "hard";

export default function MathGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameStarted, setGameStarted] = useState(false);

  const getDifficultySettings = (diff: Difficulty) => {
    switch (diff) {
      case "easy":
        return { max: 10, operations: ["+", "-"] as const };
      case "medium":
        return { max: 50, operations: ["+", "-", "*"] as const };
      case "hard":
        return { max: 100, operations: ["+", "-", "*"] as const };
    }
  };

  const generateQuestion = (): Question => {
    const settings = getDifficultySettings(difficulty);
    const operation = settings.operations[Math.floor(Math.random() * settings.operations.length)];
    
    let num1, num2, answer;
    
    switch (operation) {
      case "+":
        num1 = Math.floor(Math.random() * settings.max) + 1;
        num2 = Math.floor(Math.random() * settings.max) + 1;
        answer = num1 + num2;
        break;
      case "-":
        num1 = Math.floor(Math.random() * settings.max) + 10;
        num2 = Math.floor(Math.random() * num1) + 1; // Ensure positive result
        answer = num1 - num2;
        break;
      case "*":
        num1 = Math.floor(Math.random() * (difficulty === "medium" ? 10 : 12)) + 1;
        num2 = Math.floor(Math.random() * (difficulty === "medium" ? 10 : 12)) + 1;
        answer = num1 * num2;
        break;
    }
    
    return { num1, num2, operation, answer };
  };

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setStreak(0);
    setQuestionsAnswered(0);
    setFeedback(null);
    setUserAnswer("");
    setCurrentQuestion(generateQuestion());
  };

  const checkAnswer = () => {
    if (!currentQuestion || userAnswer === "") return;
    
    const isCorrect = parseInt(userAnswer) === currentQuestion.answer;
    
    if (isCorrect) {
      const points = 10 + (streak * 2); // Bonus for streak
      setScore(prev => {
        const newScore = prev + points;
        updateScore("math", newScore);
        return newScore;
      });
      setStreak(prev => prev + 1);
      setFeedback("correct");
      playSuccess();
    } else {
      setStreak(0);
      setFeedback("wrong");
      playHit();
    }
    
    setQuestionsAnswered(prev => prev + 1);
    
    // Show feedback then generate new question
    setTimeout(() => {
      setFeedback(null);
      setUserAnswer("");
      setCurrentQuestion(generateQuestion());
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      checkAnswer();
    }
  };

  const getDifficultyColor = (diff: Difficulty) => {
    switch (diff) {
      case "easy": return "from-green-400 to-green-600";
      case "medium": return "from-yellow-400 to-yellow-600";
      case "hard": return "from-red-400 to-red-600";
    }
  };

  const getDifficultyLabel = (diff: Difficulty) => {
    switch (diff) {
      case "easy": return "Fácil (1-10)";
      case "medium": return "Médio (1-50)";
      case "hard": return "Difícil (1-100)";
    }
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
              
              {scores.math > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.math}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-blue-600 mb-4">🧮 Matemática Divertida</h2>
              <p className="text-lg text-gray-600">
                Escolha a dificuldade e teste suas habilidades matemáticas!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {(["easy", "medium", "hard"] as Difficulty[]).map((diff) => (
                <Card 
                  key={diff}
                  className={`cursor-pointer transform hover:scale-105 transition-all duration-300 ${
                    difficulty === diff ? "ring-4 ring-blue-400" : ""
                  }`}
                  onClick={() => setDifficulty(diff)}
                >
                  <CardContent className={`p-6 bg-gradient-to-br ${getDifficultyColor(diff)} text-white text-center`}>
                    <div className="text-2xl mb-2">
                      {diff === "easy" && "😊"}
                      {diff === "medium" && "🤔"}
                      {diff === "hard" && "😤"}
                    </div>
                    <h3 className="text-xl font-bold mb-2">{getDifficultyLabel(diff)}</h3>
                    <p className="text-sm opacity-90">
                      {diff === "easy" && "Soma e subtração simples"}
                      {diff === "medium" && "Inclui multiplicação"}
                      {diff === "hard" && "Números maiores"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center">
              <Button 
                onClick={startGame} 
                size="lg" 
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 text-xl"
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
      <Card className="bg-white/95 shadow-xl w-full max-w-2xl">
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
              <h2 className="text-2xl font-bold text-blue-600">🧮 Matemática Divertida</h2>
              <div className="text-sm text-gray-600 capitalize">
                Nível: {getDifficultyLabel(difficulty)}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-semibold">Pontuação: {score}</div>
              {streak > 0 && (
                <div className="text-sm text-green-600 flex items-center gap-1">
                  <Star className="h-4 w-4 fill-current" />
                  Sequência: {streak}
                </div>
              )}
            </div>
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="text-center mb-8">
              <div className="text-6xl font-bold text-gray-800 mb-4">
                {currentQuestion.num1} {currentQuestion.operation} {currentQuestion.num2} = ?
              </div>
              
              {feedback === null ? (
                <div className="flex items-center justify-center gap-4 mb-6">
                  <Input
                    type="number"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="text-center text-2xl font-bold w-32"
                    placeholder="?"
                    autoFocus
                  />
                  <Button 
                    onClick={checkAnswer}
                    disabled={userAnswer === ""}
                    size="lg"
                    className="bg-blue-500 hover:bg-blue-600"
                  >
                    Verificar
                  </Button>
                </div>
              ) : (
                <div className="mb-6">
                  {feedback === "correct" ? (
                    <div className="text-green-600 text-3xl font-bold flex items-center justify-center gap-2">
                      <CheckCircle className="h-8 w-8" />
                      Correto! 🎉
                    </div>
                  ) : (
                    <div className="text-red-600 text-3xl font-bold flex items-center justify-center gap-2">
                      <XCircle className="h-8 w-8" />
                      Resposta: {currentQuestion.answer}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-blue-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{score}</div>
              <div className="text-sm text-blue-800">Pontos</div>
            </div>
            <div className="bg-green-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-green-600">{streak}</div>
              <div className="text-sm text-green-800">Sequência</div>
            </div>
            <div className="bg-purple-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{questionsAnswered}</div>
              <div className="text-sm text-purple-800">Perguntas</div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>💡 Dica: Use Enter para enviar a resposta rapidamente!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
