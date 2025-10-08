import { useEffect, useState } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trophy, CheckCircle, XCircle, Computer } from "lucide-react";

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

export default function ComputerGame() {
  const { setCurrentGame, updateScore, scores } = useGameLibrary();
  const { playSuccess, playHit } = useAudio();
  
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [streak, setStreak] = useState(0);

  const questions: Question[] = [
    // Easy questions
    {
      question: "O que é um computador?",
      options: ["Uma máquina que processa informações", "Um tipo de televisão", "Um brinquedo", "Um tipo de comida"],
      correctAnswer: 0,
      explanation: "O computador é uma máquina eletrônica que processa dados e informações!",
      difficulty: "easy"
    },
    {
      question: "Qual parte do computador usamos para digitar?",
      options: ["Monitor", "Teclado", "Mouse", "Alto-falante"],
      correctAnswer: 1,
      explanation: "O teclado tem todas as letras e números que usamos para escrever!",
      difficulty: "easy"
    },
    {
      question: "O que vemos na tela do computador?",
      options: ["Sons", "Cheiros", "Imagens e textos", "Sabores"],
      correctAnswer: 2,
      explanation: "O monitor mostra imagens, textos, vídeos e tudo que o computador quer nos mostrar!",
      difficulty: "easy"
    },
    {
      question: "Para que serve o mouse do computador?",
      options: ["Para fazer barulho", "Para clicar e mover o cursor", "Para escrever", "Para ouvir música"],
      correctAnswer: 1,
      explanation: "O mouse nos ajuda a clicar em botões e mover a setinha na tela!",
      difficulty: "easy"
    },
    {
      question: "O que é a Internet?",
      options: ["Uma rede que conecta computadores", "Um tipo de jogo", "Uma comida", "Um animal"],
      correctAnswer: 0,
      explanation: "A Internet conecta computadores do mundo todo para que possamos conversar e compartilhar informações!",
      difficulty: "easy"
    },

    // Medium questions
    {
      question: "O que significa 'RAM' no computador?",
      options: ["Memória onde ficam os programas em uso", "Um tipo de vírus", "Uma marca de computador", "Um jogo"],
      correctAnswer: 0,
      explanation: "RAM é a memória temporária onde o computador guarda os programas que estão sendo usados!",
      difficulty: "medium"
    },
    {
      question: "Para que serve um navegador de internet?",
      options: ["Para dirigir carros", "Para acessar sites na internet", "Para cozinhar", "Para desenhar"],
      correctAnswer: 1,
      explanation: "Navegadores como Chrome e Firefox nos permitem visitar sites na internet!",
      difficulty: "medium"
    },
    {
      question: "O que é um arquivo?",
      options: ["Um documento ou programa salvo no computador", "Um tipo de comida", "Um animal", "Uma cor"],
      correctAnswer: 0,
      explanation: "Arquivos são documentos, fotos, músicas ou programas que guardamos no computador!",
      difficulty: "medium"
    },
    {
      question: "O que significa 'baixar' ou 'fazer download'?",
      options: ["Abaixar o volume", "Copiar um arquivo da internet para o computador", "Sentar no chão", "Desligar o computador"],
      correctAnswer: 1,
      explanation: "Fazer download é copiar arquivos da internet para nosso computador!",
      difficulty: "medium"
    },
    {
      question: "Para que serve um antivírus?",
      options: ["Para curar resfriados", "Para proteger o computador de programas maliciosos", "Para jogar", "Para desenhar"],
      correctAnswer: 1,
      explanation: "O antivírus protege nosso computador de vírus e outros programas que podem causar problemas!",
      difficulty: "medium"
    },

    // Hard questions
    {
      question: "O que é um sistema operacional?",
      options: ["Um jogo", "O programa principal que controla o computador", "Um tipo de comida", "Um animal"],
      correctAnswer: 1,
      explanation: "O sistema operacional (como Windows ou Linux) é o programa principal que faz o computador funcionar!",
      difficulty: "hard"
    },
    {
      question: "O que significa 'CPU'?",
      options: ["Unidade Central de Processamento", "Computador Para Usuários", "Central de Polícia Urbana", "Clube de Programadores Unidos"],
      correctAnswer: 0,
      explanation: "CPU é o 'cérebro' do computador, onde todas as contas e processamentos são feitos!",
      difficulty: "hard"
    },
    {
      question: "O que é programação?",
      options: ["Assistir TV", "Dar instruções para o computador fazer tarefas", "Cozinhar", "Dormir"],
      correctAnswer: 1,
      explanation: "Programar é escrever instruções em uma linguagem que o computador entende para ele fazer o que queremos!",
      difficulty: "hard"
    },
    {
      question: "Para que serve a nuvem (cloud) na informática?",
      options: ["Para fazer chover", "Para armazenar dados na internet", "Para voar", "Para plantar"],
      correctAnswer: 1,
      explanation: "A nuvem é um lugar na internet onde podemos guardar nossos arquivos e acessá-los de qualquer lugar!",
      difficulty: "hard"
    },
    {
      question: "O que é inteligência artificial (IA)?",
      options: ["Um alienígena", "Programas que podem aprender e tomar decisões", "Um tipo de planta", "Uma cor"],
      correctAnswer: 1,
      explanation: "IA são programas inteligentes que podem aprender coisas novas e nos ajudar com tarefas complexas!",
      difficulty: "hard"
    }
  ];

  const getRandomQuestion = (): Question => {
    const availableQuestions = questions.filter(q => 
      !currentQuestion || q.question !== currentQuestion.question
    );
    return availableQuestions[Math.floor(Math.random() * availableQuestions.length)];
  };

  const startGame = () => {
    setGameStarted(true);
    setScore(0);
    setQuestionsAnswered(0);
    setStreak(0);
    setFeedback(null);
    setSelectedAnswer(null);
    setCurrentQuestion(getRandomQuestion());
  };

  const checkAnswer = (answerIndex: number) => {
    if (!currentQuestion || feedback !== null) return;
    
    setSelectedAnswer(answerIndex);
    
    const isCorrect = answerIndex === currentQuestion.correctAnswer;
    
    if (isCorrect) {
      const basePoints = 10;
      const difficultyBonus = currentQuestion.difficulty === "hard" ? 10 : currentQuestion.difficulty === "medium" ? 5 : 0;
      const streakBonus = streak * 2;
      const points = basePoints + difficultyBonus + streakBonus;
      
      setScore(prev => {
        const newScore = prev + points;
        updateScore("computer", newScore);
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
      setSelectedAnswer(null);
      setCurrentQuestion(getRandomQuestion());
    }, 3000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "text-green-600 bg-green-100";
      case "medium": return "text-yellow-600 bg-yellow-100";
      case "hard": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getDifficultyLabel = (difficulty: string) => {
    switch (difficulty) {
      case "easy": return "Fácil";
      case "medium": return "Médio";
      case "hard": return "Difícil";
      default: return "";
    }
  };

  const getOptionStyle = (index: number) => {
    if (feedback === null) {
      return "bg-blue-50 hover:bg-blue-100 border-blue-200 hover:border-blue-300";
    }
    
    if (index === currentQuestion?.correctAnswer) {
      return "bg-green-100 border-green-300 text-green-800";
    }
    
    if (index === selectedAnswer && index !== currentQuestion?.correctAnswer) {
      return "bg-red-100 border-red-300 text-red-800";
    }
    
    return "bg-gray-100 border-gray-200 text-gray-600";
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
              
              {scores.computer > 0 && (
                <div className="flex items-center gap-1 text-yellow-600">
                  <Trophy className="h-4 w-4" />
                  <span>Melhor: {scores.computer}</span>
                </div>
              )}
            </div>

            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-purple-600 mb-4">💻 Quiz de Informática</h2>
              <p className="text-lg text-gray-600 mb-4">
                Teste seus conhecimentos sobre computadores e tecnologia!
              </p>
              <div className="text-sm text-gray-500">
                <p>• Perguntas de diferentes níveis de dificuldade</p>
                <p>• Explicações educativas após cada resposta</p>
                <p>• Pontos extras para questões mais difíceis</p>
              </div>
            </div>

            <div className="text-center">
              <Button 
                onClick={startGame} 
                size="lg" 
                className="bg-purple-500 hover:bg-purple-600 text-white px-8 py-4 text-xl"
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
              <h2 className="text-2xl font-bold text-purple-600 flex items-center gap-2">
                <Computer className="h-6 w-6" />
                Quiz de Informática
              </h2>
              {currentQuestion && (
                <div className={`inline-block px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                  {getDifficultyLabel(currentQuestion.difficulty)}
                </div>
              )}
            </div>
            
            <div className="text-right">
              <div className="text-lg font-semibold">Pontuação: {score}</div>
              <div className="text-sm text-gray-600">
                Perguntas: {questionsAnswered} | Sequência: {streak}
              </div>
            </div>
          </div>

          {/* Question */}
          {currentQuestion && (
            <div className="mb-8">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">
                  {currentQuestion.question}
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentQuestion.options.map((option, index) => (
                    <Button
                      key={index}
                      onClick={() => checkAnswer(index)}
                      disabled={feedback !== null}
                      className={`p-4 h-auto text-left border-2 transition-all duration-300 ${getOptionStyle(index)}`}
                      variant="outline"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/80 flex items-center justify-center font-bold">
                          {String.fromCharCode(65 + index)}
                        </div>
                        <span className="flex-1">{option}</span>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Feedback */}
              {feedback !== null && (
                <div className="text-center bg-gray-50 rounded-lg p-6">
                  {feedback === "correct" ? (
                    <div className="text-green-600 mb-4">
                      <CheckCircle className="h-12 w-12 mx-auto mb-2" />
                      <div className="text-2xl font-bold">Correto! 🎉</div>
                    </div>
                  ) : (
                    <div className="text-red-600 mb-4">
                      <XCircle className="h-12 w-12 mx-auto mb-2" />
                      <div className="text-2xl font-bold">Ops! Não foi desta vez</div>
                    </div>
                  )}
                  
                  <div className="bg-white rounded-lg p-4 mt-4">
                    <div className="text-sm text-gray-600 mb-1">💡 Explicação:</div>
                    <div className="text-gray-800">{currentQuestion.explanation}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="text-center text-sm text-gray-600">
            <p>🧠 Cada pergunta ensina algo novo sobre tecnologia!</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
