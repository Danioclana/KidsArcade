import { useState, useEffect } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Trophy, CheckCircle, XCircle, Lightbulb } from "lucide-react";

interface WordChallenge {
  word: string;
  hint: string;
  category: string;
  scrambled: string;
}

type GameMode = "scramble" | "spell";

export default function WordGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [gameMode, setGameMode] = useState<GameMode | null>(null);
  const [currentChallenge, setCurrentChallenge] = useState<WordChallenge | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [streak, setStreak] = useState(0);

  const wordList: WordChallenge[] = [
    // Animais
    { word: "CACHORRO", hint: "Melhor amigo do homem, late e abana o rabo", category: "Animal", scrambled: "" },
    { word: "GATO", hint: "Animal que mia e gosta de leite", category: "Animal", scrambled: "" },
    { word: "ELEFANTE", hint: "Grande animal com tromba", category: "Animal", scrambled: "" },
    { word: "GIRAFA", hint: "Animal com pescoço muito longo", category: "Animal", scrambled: "" },
    { word: "LEAO", hint: "Rei da selva", category: "Animal", scrambled: "" },
    
    // Frutas
    { word: "BANANA", hint: "Fruta amarela e comprida", category: "Fruta", scrambled: "" },
    { word: "MACA", hint: "Fruta que pode ser vermelha ou verde", category: "Fruta", scrambled: "" },
    { word: "LARANJA", hint: "Fruta cítrica alaranjada", category: "Fruta", scrambled: "" },
    { word: "UVA", hint: "Pequenas frutas em cacho", category: "Fruta", scrambled: "" },
    { word: "MORANGO", hint: "Fruta vermelha com pontinhos", category: "Fruta", scrambled: "" },
    
    // Cores
    { word: "VERMELHO", hint: "Cor do sangue e dos bombeiros", category: "Cor", scrambled: "" },
    { word: "AZUL", hint: "Cor do céu e do mar", category: "Cor", scrambled: "" },
    { word: "VERDE", hint: "Cor da grama e das folhas", category: "Cor", scrambled: "" },
    { word: "AMARELO", hint: "Cor do sol e da banana", category: "Cor", scrambled: "" },
    { word: "ROXO", hint: "Mistura de vermelho com azul", category: "Cor", scrambled: "" },
    
    // Objetos
    { word: "LIVRO", hint: "Usamos para ler histórias", category: "Objeto", scrambled: "" },
    { word: "BOLA", hint: "Redonda, usada para jogar", category: "Objeto", scrambled: "" },
    { word: "MESA", hint: "Móvel onde comemos ou estudamos", category: "Objeto", scrambled: "" },
    { word: "CADEIRA", hint: "Móvel onde sentamos", category: "Objeto", scrambled: "" },
    { word: "LAPIS", hint: "Usamos para escrever e desenhar", category: "Objeto", scrambled: "" },
    
    // Natureza
    { word: "SOL", hint: "Estrela que ilumina nosso dia", category: "Natureza", scrambled: "" },
    { word: "LUA", hint: "Aparece no céu à noite", category: "Natureza", scrambled: "" },
    { word: "ESTRELA", hint: "Brilha no céu durante a noite", category: "Natureza", scrambled: "" },
    { word: "NUVEM", hint: "Branca e fofa no céu", category: "Natureza", scrambled: "" },
    { word: "CHUVA", hint: "Água que cai do céu", category: "Natureza", scrambled: "" }
  ];

  const scrambleWord = (word: string): string => {
    const arr = word.split('');
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    const scrambled = arr.join('');
    // Make sure it's actually scrambled
    return scrambled === word ? scrambleWord(word) : scrambled;
  };

  const getRandomWord = (): WordChallenge => {
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    return {
      ...randomWord,
      scrambled: scrambleWord(randomWord.word)
    };
  };

  const startGame = (mode: GameMode) => {
    setGameMode(mode);
    setGameStarted(true);
    setScore(0);
    setQuestionsAnswered(0);
    setStreak(0);
    setFeedback(null);
    setUserAnswer("");
    setShowHint(false);
    setCurrentChallenge(getRandomWord());
  };

  const checkAnswer = () => {
    if (!currentChallenge || userAnswer === "") return;
    
    const isCorrect = userAnswer.toUpperCase().trim() === currentChallenge.word;
    
    if (isCorrect) {
      const basePoints = 20;
      const hintPenalty = showHint ? 5 : 0;
      const streakBonus = streak * 3;
      const points = basePoints - hintPenalty + streakBonus;
      
      setScore(prev => {
        const newScore = prev + points;
        updateScore("word", newScore);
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
      setUserAnswer("");
      setShowHint(false);
      setCurrentChallenge(getRandomWord());
    }, 2500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      checkAnswer();
    }
  };

  const toggleHint = () => {
    setShowHint(!showHint);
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
              
              {scores.word > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.word}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-indigo-600 mb-4">📝 Jogo de Palavras</h2>
              <p className="text-lg text-gray-600">
                Aprenda vocabulário e ortografia de forma divertida!
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Card 
                className="cursor-pointer transform hover:scale-105 transition-all duration-300"
                onClick={() => startGame("scramble")}
              >
                <CardContent className="p-6 bg-gradient-to-br from-indigo-400 to-indigo-600 text-white text-center">
                  <div className="text-4xl mb-4">🔤</div>
                  <h3 className="text-xl font-bold mb-2">Desembaralhar</h3>
                  <p className="text-sm opacity-90">
                    Organize as letras e forme a palavra correta
                  </p>
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer transform hover:scale-105 transition-all duration-300"
                onClick={() => startGame("spell")}
              >
                <CardContent className="p-6 bg-gradient-to-br from-pink-400 to-pink-600 text-white text-center">
                  <div className="text-4xl mb-4">✍️</div>
                  <h3 className="text-xl font-bold mb-2">Soletrar</h3>
                  <p className="text-sm opacity-90">
                    Escreva a palavra corretamente usando a dica
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="text-center text-sm text-gray-600">
              <p>💡 Aprenda novas palavras enquanto se diverte!</p>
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
              <h2 className="text-2xl font-bold text-indigo-600">📝 Jogo de Palavras</h2>
              <div className="text-sm text-gray-600">
                Modo: {gameMode === "scramble" ? "Desembaralhar" : "Soletrar"}
              </div>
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
                <div className="inline-block bg-purple-100 text-purple-600 px-4 py-1 rounded-full text-sm font-medium mb-4">
                  {currentChallenge.category}
                </div>
                
                {gameMode === "scramble" ? (
                  <div className="mb-6">
                    <h3 className="text-lg text-gray-600 mb-4">Desembaralhe as letras:</h3>
                    <div className="text-5xl font-bold text-indigo-600 mb-4 tracking-wider">
                      {currentChallenge.scrambled}
                    </div>
                  </div>
                ) : (
                  <div className="mb-6">
                    <h3 className="text-lg text-gray-600 mb-4">Escreva a palavra:</h3>
                  </div>
                )}

                {/* Hint Button */}
                <div className="mb-4">
                  <Button
                    onClick={toggleHint}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2 mx-auto"
                  >
                    <Lightbulb className="h-4 w-4" />
                    {showHint ? "Esconder Dica" : "Ver Dica (-5 pontos)"}
                  </Button>
                </div>

                {showHint && (
                  <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4 mb-4">
                    <div className="text-sm text-yellow-800 mb-1">💡 Dica:</div>
                    <div className="text-gray-800 font-medium">{currentChallenge.hint}</div>
                  </div>
                )}
              </div>

              {/* Answer Input */}
              {feedback === null ? (
                <div className="flex items-center justify-center gap-4 mb-6">
                  <Input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value.toUpperCase())}
                    onKeyPress={handleKeyPress}
                    className="text-center text-2xl font-bold uppercase w-64"
                    placeholder="Digite aqui..."
                    autoFocus
                    maxLength={currentChallenge.word.length + 5}
                  />
                  <Button 
                    onClick={checkAnswer}
                    disabled={userAnswer === ""}
                    size="lg"
                    className="bg-indigo-500 hover:bg-indigo-600"
                  >
                    Verificar
                  </Button>
                </div>
              ) : (
                <div className="text-center mb-6">
                  {feedback === "correct" ? (
                    <div className="text-green-600">
                      <CheckCircle className="h-16 w-16 mx-auto mb-2" />
                      <div className="text-3xl font-bold mb-2">Correto! 🎉</div>
                      <div className="text-lg text-gray-600">
                        A palavra era: <span className="font-bold text-indigo-600">{currentChallenge.word}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="text-red-600">
                      <XCircle className="h-16 w-16 mx-auto mb-2" />
                      <div className="text-3xl font-bold mb-2">Ops! Tente novamente</div>
                      <div className="text-lg text-gray-600">
                        A palavra correta era: <span className="font-bold text-indigo-600">{currentChallenge.word}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="bg-indigo-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-indigo-600">{score}</div>
              <div className="text-sm text-indigo-800">Pontuação</div>
            </div>
            <div className="bg-purple-100 rounded-lg p-4">
              <div className="text-2xl font-bold text-purple-600">{questionsAnswered}</div>
              <div className="text-sm text-purple-800">Palavras</div>
            </div>
          </div>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>⌨️ Pressione Enter para verificar sua resposta!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
