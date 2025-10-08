import { useEffect, useState } from "react";
import { useAchievements } from "@/lib/stores/useAchievements";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy } from "lucide-react";

export default function AchievementNotification() {
  const { achievements, newlyUnlocked, clearNewlyUnlocked } = useAchievements();
  const [currentAchievement, setCurrentAchievement] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (newlyUnlocked.length > 0 && !currentAchievement) {
      // Show the first newly unlocked achievement
      const achievementId = newlyUnlocked[0];
      setCurrentAchievement(achievementId);
      setIsVisible(true);

      // Hide after 5 seconds
      setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => {
          setCurrentAchievement(null);
          // Remove from newly unlocked list
          clearNewlyUnlocked();
        }, 500); // Wait for fade out animation
      }, 5000);
    }
  }, [newlyUnlocked, currentAchievement, clearNewlyUnlocked]);

  if (!currentAchievement || !isVisible) return null;

  const achievement = achievements.find(a => a.id === currentAchievement);
  if (!achievement) return null;

  return (
    <div className="fixed top-4 right-4 z-50 animate-in slide-in-from-top-2 duration-500">
      <Card className="bg-gradient-to-br from-yellow-400 to-orange-500 border-4 border-yellow-300 shadow-2xl w-80">
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-shrink-0">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl shadow-lg">
                {achievement.icon}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="h-5 w-5 text-white" />
                <span className="text-white font-bold text-sm uppercase tracking-wide">
                  Conquista Desbloqueada!
                </span>
              </div>
              <h3 className="text-white font-bold text-lg leading-tight mb-1">
                {achievement.title}
              </h3>
              <p className="text-white/90 text-sm leading-tight">
                {achievement.description}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
