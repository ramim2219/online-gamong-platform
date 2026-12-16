
export type GameType = "2d" | "3d";

export type GameEngine =
  | "phaser"
  | "threejs"
  | "canvas"
  | "dom";

export type GameCategory =
  | "arcade"
  | "puzzle"
  | "racing"
  | "sports"
  | "board"
  | "casual"
  | "action";

export type GameDifficulty =
  | "easy"
  | "medium"
  | "hard";

export type GameStatus =
  | "published"
  | "coming-soon"
  | "draft";

export interface GameControl {
  input: string;
  action: string;
}

export interface Game {
  id: string;
  slug: string;
  title: string;
  description: string;

  type: GameType;
  engine: GameEngine;
  category: GameCategory;
  difficulty: GameDifficulty;
  status: GameStatus;

  thumbnail: string;
  tags: string[];

  featured: boolean;
  popular: boolean;

  mobileSupported: boolean;
  desktopSupported: boolean;

  releaseDate?: string;

  // Game Details
  longDescription?: string;
  instructions?: string[];
  controls?: GameControl[];
  features?: string[];
  tips?: string[];
}
