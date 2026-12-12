import type {
  GameAction,
  GameResult,
  GameScore,
  GameStateChange,
} from "./game.types";

import type { GameSettings } from "./settings.types";

export interface GameEventMap {
  ready: undefined;

  start: undefined;

  pause: undefined;

  resume: undefined;

  restart: undefined;

  destroy: undefined;

  "game-over": GameResult;

  "state-change": GameStateChange;

  "score-change": GameScore;

  "high-score": number;

  "settings-change": GameSettings;

  "input-down": GameAction;

  "input-up": GameAction;

  error: Error;
}

export type GameEventName = keyof GameEventMap;

export type GameEventListener<K extends GameEventName> = (
  payload: GameEventMap[K]
) => void;