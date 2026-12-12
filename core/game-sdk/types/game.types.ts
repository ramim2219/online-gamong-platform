export type GameState =
  | "idle"
  | "initializing"
  | "ready"
  | "running"
  | "paused"
  | "game-over"
  | "error"
  | "destroyed";

export type GameAction =
  | "up"
  | "down"
  | "left"
  | "right"
  | "jump"
  | "action"
  | "pause";

export interface GameSDKConfig {
  gameId: string;

  container: HTMLElement;

  autoPauseOnBlur?: boolean;

  keyBindings?: Readonly<Record<string, GameAction>>;
}

export interface GameResult {
  gameId: string;
  score: number;
  highScore: number;
  isNewHighScore: boolean;
  duration: number;
}

export interface GameScore {
  current: number;
  highScore: number;
}

export interface GameStateChange {
  previous: GameState;
  current: GameState;
}