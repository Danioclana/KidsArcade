import { create } from "zustand";
import { subscribeWithSelector } from "zustand/middleware";

export type GameType = "snake" | "math" | "money" | "computer" | "memory" | "word" | "color" | null;

interface GameScores {
  snake: number;
  math: number;
  money: number;
  computer: number;
  memory: number;
  word: number;
  color: number;
}

interface GameLibraryState {
  currentGame: GameType;
  scores: GameScores;
  
  // Actions
  setCurrentGame: (game: GameType) => void;
  updateScore: (game: keyof GameScores, score: number) => void;
  resetScores: () => void;
}

const defaultScores: GameScores = {
  snake: 0,
  math: 0,
  money: 0,
  computer: 0,
  memory: 0,
  word: 0,
  color: 0
};

// Load scores from localStorage
const loadScores = (): GameScores => {
  try {
    const saved = localStorage.getItem("gameLibraryScores");
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...defaultScores, ...parsed };
    }
  } catch (error) {
    console.log("Error loading scores:", error);
  }
  return defaultScores;
};

// Save scores to localStorage
const saveScores = (scores: GameScores) => {
  try {
    localStorage.setItem("gameLibraryScores", JSON.stringify(scores));
  } catch (error) {
    console.log("Error saving scores:", error);
  }
};

export const useGameLibrary = create<GameLibraryState>()(
  subscribeWithSelector((set, get) => ({
    currentGame: null,
    scores: loadScores(),
    
    setCurrentGame: (game) => {
      set({ currentGame: game });
    },
    
    updateScore: (game, score) => {
      set((state) => {
        const newScores = {
          ...state.scores,
          [game]: Math.max(state.scores[game], score) // Keep the highest score
        };
        saveScores(newScores);
        return { scores: newScores };
      });
    },
    
    resetScores: () => {
      const resetScores = defaultScores;
      saveScores(resetScores);
      set({ scores: resetScores });
    }
  }))
);
