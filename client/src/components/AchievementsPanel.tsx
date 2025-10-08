import { useAchievements } from "@/lib/stores/useAchievements";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trophy, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface AchievementsPanelProps {
  onClose: () => void;
}

export default function AchievementsPanel({ onClose }: AchievementsPanelProps) {
  const { achievements } = useAchievements();

  const unlockedCount = achievements.filter(a => a.unlocked).length;
  const totalCount = achievements.length;
  const percentage = Math.round((unlockedCount / totalCount) * 100);

  const categories = {
    games: { name: "Jogos", icon: "🎮" },
    score: { name: "Pontuação", icon: "🎯" },
    streak: { name: "Sequência", icon: "🔥" },
    special: { name: "Especial", icon: "⭐" }
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-4">
      <Card className="bg-white/95 shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <CardContent className="p-6 flex flex-col h-full">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <Button 
              onClick={onClose}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Voltar
            </Button>
            
            <div className="text-center">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
                <Trophy className="h-8 w-8 text-yellow-500" />
                Conquistas
              </h2>
            </div>
            
            <div className="text-right">
              <div className="text-2xl font-bold text-yellow-600">{unlockedCount}/{totalCount}</div>
              <div className="text-sm text-gray-600">{percentage}% Completo</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-yellow-400 to-orange-500 transition-all duration-500 rounded-full"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {/* Achievements List */}
          <div className="flex-1 overflow-y-auto space-y-6">
            {Object.entries(categories).map(([categoryKey, category]) => {
              const categoryAchievements = achievements.filter(a => a.category === categoryKey);
              if (categoryAchievements.length === 0) return null;

              return (
                <div key={categoryKey}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{category.icon}</span>
                    <h3 className="text-xl font-bold text-gray-800">{category.name}</h3>
                    <Badge variant="secondary">
                      {categoryAchievements.filter(a => a.unlocked).length}/{categoryAchievements.length}
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {categoryAchievements.map((achievement) => (
                      <Card 
                        key={achievement.id}
                        className={`${
                          achievement.unlocked
                            ? "bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-300"
                            : "bg-gray-50 border-gray-300 opacity-60"
                        } transition-all duration-300`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                              achievement.unlocked
                                ? "bg-yellow-200"
                                : "bg-gray-300"
                            }`}>
                              {achievement.unlocked ? achievement.icon : <Lock className="h-6 w-6 text-gray-500" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className={`font-bold text-sm mb-1 ${
                                achievement.unlocked ? "text-gray-800" : "text-gray-600"
                              }`}>
                                {achievement.title}
                              </h4>
                              <p className={`text-xs mb-2 ${
                                achievement.unlocked ? "text-gray-600" : "text-gray-500"
                              }`}>
                                {achievement.description}
                              </p>
                              {achievement.unlocked && achievement.unlockedAt && (
                                <p className="text-xs text-yellow-600 font-medium">
                                  ✓ Desbloqueado
                                </p>
                              )}
                              {!achievement.unlocked && (
                                <p className="text-xs text-gray-500 italic">
                                  {achievement.requirement}
                                </p>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
