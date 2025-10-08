import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: Date;
  category: "games" | "score" | "streak" | "special";
  requirement: string;
}

interface AchievementsState {
  achievements: Achievement[];
  newlyUnlocked: string[];
  
  // Actions
  unlockAchievement: (id: string) => void;
  checkAchievements: (stats: GameStats) => void;
  clearNewlyUnlocked: () => void;
}

export interface GameStats {
  totalGamesPlayed: number;
  totalScore: number;
  highestScore: number;
  gamesCompleted: {
    snake: number;
    math: number;
    money: number;
    computer: number;
    memory: number;
    word: number;
    color: number;
  };
  scores: {
    snake: number;
    math: number;
    money: number;
    computer: number;
    memory: number;
    word: number;
    color: number;
  };
}

const defaultAchievements: Achievement[] = [
  // Games Played Achievements
  {
    id: "first_game",
    title: "Primeira Jogada",
    description: "Jogue qualquer jogo pela primeira vez",
    icon: "🎮",
    unlocked: false,
    category: "games",
    requirement: "Play 1 game"
  },
  {
    id: "game_explorer",
    title: "Explorador de Jogos",
    description: "Jogue todos os 7 jogos disponíveis",
    icon: "🗺️",
    unlocked: false,
    category: "games",
    requirement: "Play all 7 games"
  },
  
  // Score Achievements
  {
    id: "score_100",
    title: "Primeiros 100",
    description: "Alcance 100 pontos em qualquer jogo",
    icon: "💯",
    unlocked: false,
    category: "score",
    requirement: "Score 100 in any game"
  },
  {
    id: "score_500",
    title: "Meio Caminho",
    description: "Alcance 500 pontos em qualquer jogo",
    icon: "🎯",
    unlocked: false,
    category: "score",
    requirement: "Score 500 in any game"
  },
  {
    id: "score_1000",
    title: "Mestre dos Mil",
    description: "Alcance 1000 pontos em qualquer jogo",
    icon: "👑",
    unlocked: false,
    category: "score",
    requirement: "Score 1000 in any game"
  },
  {
    id: "total_score_1000",
    title: "Colecionador de Pontos",
    description: "Acumule 1000 pontos no total",
    icon: "💰",
    unlocked: false,
    category: "score",
    requirement: "Total score 1000"
  },
  
  // Game Specific Achievements
  {
    id: "snake_master",
    title: "Mestre da Cobrinha",
    description: "Alcance 200 pontos no Jogo da Cobrinha",
    icon: "🐍",
    unlocked: false,
    category: "score",
    requirement: "Snake score 200"
  },
  {
    id: "math_genius",
    title: "Gênio da Matemática",
    description: "Alcance 300 pontos na Matemática",
    icon: "🧮",
    unlocked: false,
    category: "score",
    requirement: "Math score 300"
  },
  {
    id: "money_expert",
    title: "Expert em Dinheiro",
    description: "Alcance 250 pontos no Jogo de Dinheiro",
    icon: "💵",
    unlocked: false,
    category: "score",
    requirement: "Money score 250"
  },
  {
    id: "tech_wizard",
    title: "Mago da Tecnologia",
    description: "Alcance 300 pontos no Quiz de Informática",
    icon: "💻",
    unlocked: false,
    category: "score",
    requirement: "Computer score 300"
  },
  {
    id: "memory_champion",
    title: "Campeão da Memória",
    description: "Alcance 500 pontos no Jogo da Memória",
    icon: "🧠",
    unlocked: false,
    category: "score",
    requirement: "Memory score 500"
  },
  {
    id: "word_master",
    title: "Mestre das Palavras",
    description: "Alcance 300 pontos no Jogo de Palavras",
    icon: "📖",
    unlocked: false,
    category: "score",
    requirement: "Word score 300"
  },
  {
    id: "color_artist",
    title: "Artista das Cores",
    description: "Alcance 250 pontos no Jogo de Cores",
    icon: "🎨",
    unlocked: false,
    category: "score",
    requirement: "Color score 250"
  },
  
  // Special Achievements
  {
    id: "perfect_student",
    title: "Aluno Perfeito",
    description: "Alcance 200+ pontos em todos os jogos",
    icon: "⭐",
    unlocked: false,
    category: "special",
    requirement: "Score 200+ in all games"
  },
  {
    id: "dedicated_learner",
    title: "Aprendiz Dedicado",
    description: "Jogue cada jogo pelo menos 5 vezes",
    icon: "📚",
    unlocked: false,
    category: "special",
    requirement: "Play each game 5 times"
  }
];

// Load achievements from localStorage
const loadAchievements = (): Achievement[] => {
  try {
    const saved = localStorage.getItem("gameAchievements");
    if (saved) {
      const parsed = JSON.parse(saved);
      return defaultAchievements.map(achievement => {
        const savedAchievement = parsed.find((a: Achievement) => a.id === achievement.id);
        return savedAchievement ? { ...achievement, ...savedAchievement } : achievement;
      });
    }
  } catch (error) {
    console.log("Error loading achievements:", error);
  }
  return defaultAchievements;
};

// Save achievements to localStorage
const saveAchievements = (achievements: Achievement[]) => {
  try {
    localStorage.setItem("gameAchievements", JSON.stringify(achievements));
  } catch (error) {
    console.log("Error saving achievements:", error);
  }
};

export const useAchievements = create<AchievementsState>()(
  subscribeWithSelector((set, get) => ({
    achievements: loadAchievements(),
    newlyUnlocked: [],
    
    unlockAchievement: (id: string) => {
      set((state) => {
        const achievement = state.achievements.find(a => a.id === id);
        if (!achievement || achievement.unlocked) return state;
        
        const newAchievements = state.achievements.map(a =>
          a.id === id
            ? { ...a, unlocked: true, unlockedAt: new Date() }
            : a
        );
        
        saveAchievements(newAchievements);
        
        return {
          achievements: newAchievements,
          newlyUnlocked: [...state.newlyUnlocked, id]
        };
      });
    },
    
    checkAchievements: (stats: GameStats) => {
      const { achievements, unlockAchievement } = get();
      
      // Check if each achievement should be unlocked
      achievements.forEach(achievement => {
        if (achievement.unlocked) return;
        
        let shouldUnlock = false;
        
        switch (achievement.id) {
          case "first_game":
            shouldUnlock = stats.totalGamesPlayed >= 1;
            break;
          case "game_explorer":
            const gamesPlayed = Object.values(stats.scores).filter(score => score > 0).length;
            shouldUnlock = gamesPlayed >= 7;
            break;
          case "score_100":
            shouldUnlock = stats.highestScore >= 100;
            break;
          case "score_500":
            shouldUnlock = stats.highestScore >= 500;
            break;
          case "score_1000":
            shouldUnlock = stats.highestScore >= 1000;
            break;
          case "total_score_1000":
            shouldUnlock = stats.totalScore >= 1000;
            break;
          case "snake_master":
            shouldUnlock = stats.scores.snake >= 200;
            break;
          case "math_genius":
            shouldUnlock = stats.scores.math >= 300;
            break;
          case "money_expert":
            shouldUnlock = stats.scores.money >= 250;
            break;
          case "tech_wizard":
            shouldUnlock = stats.scores.computer >= 300;
            break;
          case "memory_champion":
            shouldUnlock = stats.scores.memory >= 500;
            break;
          case "word_master":
            shouldUnlock = stats.scores.word >= 300;
            break;
          case "color_artist":
            shouldUnlock = stats.scores.color >= 250;
            break;
          case "perfect_student":
            shouldUnlock = Object.values(stats.scores).every(score => score >= 200);
            break;
          case "dedicated_learner":
            shouldUnlock = Object.values(stats.gamesCompleted).every(count => count >= 5);
            break;
        }
        
        if (shouldUnlock) {
          unlockAchievement(achievement.id);
        }
      });
    },
    
    clearNewlyUnlocked: () => {
      set({ newlyUnlocked: [] });
    }
  }))
);
