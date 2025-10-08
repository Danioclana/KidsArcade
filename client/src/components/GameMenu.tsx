import { useState } from "react";
import { useGameLibrary } from "@/lib/stores/useGameLibrary";
import { useAudio } from "@/lib/stores/useAudio";
import { useAchievements } from "@/lib/stores/useAchievements";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Gamepad2, 
  Calculator, 
  Coins, 
  Computer, 
  Volume2, 
  VolumeX,
  Trophy,
  Star,
  Brain,
  BookOpen,
  Palette
} from "lucide-react";
import AchievementsPanel from "./AchievementsPanel";

export default function GameMenu() {
  const { setCurrentGame, scores } = useGameLibrary();
  const { isMuted, toggleMute } = useAudio();
  const { achievements } = useAchievements();
  const [showAchievements, setShowAchievements] = useState(false);

  const games = [
    {
      id: "snake" as const,
      name: "Jogo da Cobrinha",
      description: "Colete maçãs e cresça sem bater nas paredes!",
      icon: Gamepad2,
      color: "from-green-400 to-green-600",
      textColor: "text-white"
    },
    {
      id: "math" as const,
      name: "Matemática Divertida",
      description: "Resolva contas de adição, subtração e multiplicação!",
      icon: Calculator,
      color: "from-blue-400 to-blue-600",
      textColor: "text-white"
    },
    {
      id: "money" as const,
      name: "Aprendendo Dinheiro",
      description: "Conte moedas, notas e aprenda sobre trocos!",
      icon: Coins,
      color: "from-yellow-400 to-yellow-600",
      textColor: "text-white"
    },
    {
      id: "computer" as const,
      name: "Quiz de Informática",
      description: "Teste seus conhecimentos sobre computadores!",
      icon: Computer,
      color: "from-purple-400 to-purple-600",
      textColor: "text-white"
    },
    {
      id: "memory" as const,
      name: "Jogo da Memória",
      description: "Encontre os pares de cartas iguais!",
      icon: Brain,
      color: "from-purple-500 to-pink-500",
      textColor: "text-white"
    },
    {
      id: "word" as const,
      name: "Jogo de Palavras",
      description: "Desembaralhe letras e aprenda vocabulário!",
      icon: BookOpen,
      color: "from-indigo-400 to-indigo-600",
      textColor: "text-white"
    },
    {
      id: "color" as const,
      name: "Jogo de Cores",
      description: "Aprenda cores e suas combinações!",
      icon: Palette,
      color: "from-pink-400 to-rose-600",
      textColor: "text-white"
    }
  ];

  const getTotalScore = () => {
    return Object.values(scores).reduce((total, score) => total + score, 0);
  };

  const unlockedAchievements = achievements.filter(a => a.unlocked).length;
  const totalAchievements = achievements.length;

  if (showAchievements) {
    return <AchievementsPanel onClose={() => setShowAchievements(false)} />;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-4 relative">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-6xl font-bold text-white mb-4 drop-shadow-lg animate-bounce">
          🎮 Jogos Educativos 🎮
        </h1>
        <p className="text-xl text-white/90 drop-shadow-md">
          Escolha um jogo para começar a diversão!
        </p>
        
        {/* Score Display */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-300" />
          <span className="text-white font-bold text-lg">
            Pontuação Total: {getTotalScore()}
          </span>
          <Trophy className="h-6 w-6 text-yellow-300" />
        </div>
      </div>

      {/* Games Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-6xl">
        {games.map((game) => {
          const IconComponent = game.icon;
          return (
            <Card 
              key={game.id} 
              className={`bg-gradient-to-br ${game.color} border-none shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer`}
              onClick={() => setCurrentGame(game.id)}
            >
              <CardContent className="p-8 text-center">
                <div className="mb-6">
                  <IconComponent className={`h-16 w-16 mx-auto ${game.textColor} drop-shadow-lg`} />
                </div>
                
                <h3 className={`text-2xl font-bold ${game.textColor} mb-3 drop-shadow-md`}>
                  {game.name}
                </h3>
                
                <p className={`${game.textColor}/90 text-sm mb-4 drop-shadow-sm`}>
                  {game.description}
                </p>

                {/* Individual Score */}
                {scores[game.id] > 0 && (
                  <div className={`flex items-center justify-center gap-1 ${game.textColor}/80`}>
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-medium">
                      Melhor: {scores[game.id]}
                    </span>
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                )}

                <Button 
                  className="mt-4 bg-white/20 hover:bg-white/30 text-white border-white/30 hover:border-white/50 transition-all duration-300"
                  size="lg"
                >
                  Jogar Agora!
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Sound Toggle and Achievements */}
      <div className="absolute top-4 right-4 flex gap-2">
        <Button
          onClick={() => setShowAchievements(true)}
          size="lg"
          className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:border-white/50 backdrop-blur-sm flex items-center gap-2"
        >
          <Trophy className="h-6 w-6" />
          <span className="text-sm font-bold">{unlockedAchievements}/{totalAchievements}</span>
        </Button>
        <Button
          onClick={toggleMute}
          size="lg"
          className="bg-white/20 hover:bg-white/30 text-white border-white/30 hover:border-white/50 backdrop-blur-sm"
        >
          {isMuted ? (
            <VolumeX className="h-6 w-6" />
          ) : (
            <Volume2 className="h-6 w-6" />
          )}
        </Button>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-white/70 text-sm">
        <p>Use as setas do teclado ou WASD para jogar • Divirta-se aprendendo!</p>
      </div>
    </div>
  );
}
