
import type { GameCategory } from "@/types/game";

interface GameArtwork {
  emoji: string;
  gradient: string;
}

export const gameArtwork: Record<string, GameArtwork> = {
  snake: {
    emoji: "🐍",
    gradient: "from-emerald-700 to-green-950",
  },

  "2048": {
    emoji: "🔢",
    gradient: "from-amber-600 to-orange-950",
  },

  "block-puzzle": {
    emoji: "🧩",
    gradient: "from-indigo-600 to-blue-950",
  },

  "rolling-ball-3d": {
    emoji: "🔮",
    gradient: "from-cyan-600 to-slate-950",
  },

  "car-racing-3d": {
    emoji: "🏎️",
    gradient: "from-purple-600 to-violet-950",
  },
};

export const categoryArtwork: Record<
  GameCategory,
  GameArtwork
> = {
  arcade: {
    emoji: "🕹️",
    gradient: "from-violet-700 to-purple-950",
  },

  puzzle: {
    emoji: "🧩",
    gradient: "from-cyan-700 to-blue-950",
  },

  racing: {
    emoji: "🏎️",
    gradient: "from-orange-700 to-red-950",
  },

  sports: {
    emoji: "⚽",
    gradient: "from-emerald-700 to-green-950",
  },

  board: {
    emoji: "♟️",
    gradient: "from-amber-700 to-yellow-950",
  },

  casual: {
    emoji: "🎮",
    gradient: "from-pink-700 to-rose-950",
  },

  action: {
    emoji: "⚡",
    gradient: "from-red-700 to-rose-950",
  },
};
