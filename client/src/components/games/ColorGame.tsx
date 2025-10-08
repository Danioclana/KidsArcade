import { useState, useEffect } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trophy, CheckCircle, XCircle, Palette } from "lucide-react";

interface Color {
  name: string;
  hex: string;
  rgb: string;
}

interface ColorChallenge {
  type: "name" | "mix" | "match";
  targetColor: Color;
  options: Color[];
  question: string;
  mixColors?: { color1: Color; color2: Color };
}

type GameMode = "learn" | "quiz";

export default function ColorGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<ColorChallenge | null>(null);
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [streak, setStreak] = useState(0);

  const colors: Color[] = [
    { name: "Vermelho", hex: "#EF4444", rgb: "rgb(239, 68, 68)" },
    { name: "Azul", hex: "#3B82F6", rgb: "rgb(59, 130, 246)" },
    { name: "Verde", hex: "#22C55E", rgb: "rgb(34, 197, 94)" },
    { name: "Amarelo", hex: "#FBBF24", rgb: "rgb(251, 191, 36)" },
    { name: "Roxo", hex: "#A855F7", rgb: "rgb(168, 85, 247)" },
    { name: "Rosa", hex: "#EC4899", rgb: "rgb(236, 72, 153)" },
    { name: "Laranja", hex: "#F97316", rgb: "rgb(249, 115, 22)" },
    { name: "Marrom", hex: "#92400E", rgb: "rgb(146, 64, 14)" },
    { name: "Preto", hex: "#000000", rgb: "rgb(0, 0, 0)" },
    { name: "Branco", hex: "#FFFFFF", rgb: "rgb(255, 255, 255)" },
    { name: "Cinza", hex: "#6B7280", rgb: "rgb(107, 114, 128)" },
    { name: "Turquesa", hex: "#06B6D4", rgb: "rgb(6, 182, 212)" },
  ];

  const colorMixes: { [key: string]: string } = {
    "Vermelho+Azul": "Roxo",
    "Azul+Vermelho": "Roxo",
    "Vermelho+Amarelo": "Laranja",
    "Amarelo+Vermelho": "Laranja",
    "Azul+Amarelo": "Verde",
    "Amarelo+Azul": "Verde",
    "Vermelho+Branco": "Rosa",
    "Branco+Vermelho": "Rosa",
  };

  const generateNameChallenge = (): ColorChallenge => {
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    const wrongColors = colors.filter(c => c.name !== targetColor.name);
    const shuffled = [...wrongColors].sort(() => Math.random() - 0.5);
    const options = [targetColor, ...shuffled.slice(0, 3)].sort(() => Math.random() - 0.5);

    return {
      type: "name",
      targetColor,
      options,
      question: `Qual é a cor ${targetColor.name}?`
    };
  };

  const generateMixChallenge = (): ColorChallenge => {
    const mixKeys = Object.keys(colorMixes);
    const randomMix = mixKeys[Math.floor(Math.random() * mixKeys.length)];
    const [color1Name, color2Name] = randomMix.split('+');
    
    const color1 = colors.find(c => c.name === color1Name)!;
    const color2 = colors.find(c => c.name === color2Name)!;
    const resultName = colorMixes[randomMix];
    const targetColor = colors.find(c => c.name === resultName)!;
    
    const wrongColors = colors.filter(c => c.name !== resultName && c.name !== color1Name && c.name !== color2Name);
    const shuffled = [...wrongColors].sort(() => Math.random() - 0.5);
    const options = [targetColor, ...shuffled.slice(0, 2)].sort(() => Math.random() - 0.5);

    return {
      type: "mix",
      targetColor,
      options,
      question: `Qual cor resulta da mistura de ${color1Name} + ${color2Name}?`,
      mixColors: { color1, color2 }
    };
  };

  const generateMatchChallenge = (): ColorChallenge => {
    const targetColor = colors[Math.floor(Math.random() * colors.length)];
    const wrongColors = colors.filter(c => c.name !== targetColor.name);
    const shuffled = [...wrongColors].sort(() => Math.random() - 0.5);
    const options = [targetColor, ...shuffled.slice(0, 3)].sort(() => Math.random() - 0.5);

    return {
      type: "match",
      targetColor,
      options,
      question: `Clique na cor chamada "${targetColor.name}"`
    };
  };

  const generateChallenge = (): ColorChallenge => {
    const challengeTypes = [generateNameChallenge, generateMixChallenge, generateMatchChallenge];
    const randomType = challengeTypes[Math.floor(Math.random() * challengeTypes.length)];
    return randomType();
  };

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameStarted(true);
    setScore(0);
    setQuestionsAnswered(0);
    setStreak(0);
    setFeedback(null);
    setSelectedColor(null);
    setCurrentChallenge(generateChallenge());
  };

  const checkAnswer = (color: Color) => {
    if (!currentChallenge || feedback !== null) return;
    
    setSelectedColor(color);
    
    const isCorrect = color.name === currentChallenge.targetColor.name;
    
    if (isCorrect) {
      const basePoints = 15;
      const mixBonus = currentChallenge.type === "mix" ? 10 : 0;
      const streakBonus = streak * 2;
      const points = basePoints + mixBonus + streakBonus;
      
      setScore(prev => {
        const newScore = prev + points;
        updateScore("color", newScore);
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
    
    // Show feedback then generate new challenge
    setTimeout(() => {
      setFeedback(null);
      setSelectedColor(null);
      setCurrentChallenge(generateChallenge());
    }, 2000);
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
              
              {scores.color > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.color}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 bg-clip-text text-transparent mb-4">
                🎨 Jogo de Cores
              </h2>
              <p className="text-lg text-gray-600">
                Aprenda sobre cores e suas combinações!
              </p>
            </div>

            {/* Color Palette Display */}
            <div className="mb-8">
              <h3 className="text-center text-sm text-gray-600 mb-3">Cores que você vai aprender:</h3>
              <div className="grid grid-cols-4 md:grid-cols-6 gap-2">
                {colors.map((color) => (
                  <div key={color.name} className="text-center">
                    <div 
                      className="w-full aspect-square rounded-lg shadow-md mb-1 border-2 border-gray-300"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="text-xs text-gray-700">{color.name}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center">
              <Button 
                onClick={() => startGame("quiz")} 
                size="lg" 
                className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-8 py-4 text-xl"
              >
                Começar Quiz
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              <h2 className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent flex items-center gap-2">
                <Palette className="h-6 w-6 text-purple-500" />
                Jogo de Cores
              </h2>
            </div>
            
            <div className="text-right">
              <div className="text-lg font-semibold">Pontos: {score}</div>
              {streak > 0 && (
                <div className="text-sm text-green-600">Sequência: {streak}</div>
              )}
            </div>
          </div>

          {/* Challenge */}
          {currentChallenge && (
            <div className="mb-8">
              <div className="text-center mb-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  {currentChallenge.question}
                </h3>

                {/* Mix Colors Display */}
                {currentChallenge.type === "mix" && currentChallenge.mixColors && (
                  <div className="flex items-center justify-center gap-4 mb-6">
                    <div className="text-center">
                      <div 
                        className="w-20 h-20 rounded-lg shadow-lg border-4 border-white"
                        style={{ backgroundColor: currentChallenge.mixColors.color1.hex }}
                      />
                      <div className="text-sm font-medium mt-2">{currentChallenge.mixColors.color1.name}</div>
                    </div>
                    <div className="text-3xl font-bold text-gray-400">+</div>
                    <div className="text-center">
                      <div 
                        className="w-20 h-20 rounded-lg shadow-lg border-4 border-white"
                        style={{ backgroundColor: currentChallenge.mixColors.color2.hex }}
                      />
                      <div className="text-sm font-medium mt-2">{currentChallenge.mixColors.color2.name}</div>
                    </div>
                    <div className="text-3xl font-bold text-gray-400">=</div>
                    <div className="text-3xl font-bold text-gray-400">?</div>
                  </div>
                )}

                {/* Target Color Display (for name challenge) */}
                {currentChallenge.type === "name" && (
                  <div className="flex justify-center mb-6">
                    <div 
                      className="w-40 h-40 rounded-2xl shadow-2xl border-4 border-white"
                      style={{ backgroundColor: currentChallenge.targetColor.hex }}
                    />
                  </div>
                )}

                {/* Color Options */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {currentChallenge.options.map((color, index) => {
                    let buttonClass = "p-6 rounded-xl shadow-lg transform transition-all duration-300 border-4";
                    
                    if (feedback === null) {
                      buttonClass += " hover:scale-110 hover:shadow-2xl border-gray-300 cursor-pointer";
                    } else if (color.name === currentChallenge.targetColor.name) {
                      buttonClass += " border-green-500 scale-110";
                    } else if (selectedColor && color.name === selectedColor.name) {
                      buttonClass += " border-red-500 scale-95";
                    } else {
                      buttonClass += " border-gray-300 opacity-50";
                    }

                    return (
                      <button
                        key={index}
                        onClick={() => checkAnswer(color)}
                        disabled={feedback !== null}
                        className={buttonClass}
                      >
                        <div 
                          className="w-full h-24 rounded-lg mb-2"
                          style={{ backgroundColor: color.hex }}
                        />
                        <div className="text-sm font-bold text-gray-800">{color.name}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback */}
              {feedback !== null && (
                <div className="text-center mt-6">
                  {feedback === "correct" ? (
                    <div className="text-green-600 text-2xl font-bold flex items-center justify-center gap-2">
                      <CheckCircle className="h-8 w-8" />
                      Correto! 🎉
                    </div>
                  ) : (
                    <div className="text-red-600 text-2xl font-bold flex items-center justify-center gap-2">
                      <XCircle className="h-8 w-8" />
                      A resposta era: {currentChallenge.targetColor.name}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{score}</div>
              <div className="text-sm text-purple-800">Pontuação</div>
            </div>
            <div className="bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-blue-600">{questionsAnswered}</div>
              <div className="text-sm text-blue-800">Perguntas</div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>🎨 Aprenda as cores e suas misturas mágicas!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
