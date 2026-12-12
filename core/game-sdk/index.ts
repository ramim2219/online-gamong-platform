export { GameSDK } from "./GameSDK";

export { EventManager } from "./managers/EventManager";

export { StateManager } from "./managers/StateManager";

export { ScoreManager } from "./managers/ScoreManager";

export { InputManager } from "./managers/InputManager";

export { AudioManager } from "./managers/AudioManager";

export { SettingsManager } from "./managers/SettingsManager";

export { StorageAdapter } from "./storage/StorageAdapter";

export type { IGame } from "./interfaces/game.interface";

export type {
  GameState,
  GameAction,
  GameSDKConfig,
  GameResult,
  GameScore,
  GameStateChange,
} from "./types/game.types";

export type {
  GameEventMap,
  GameEventName,
  GameEventListener,
} from "./types/event.types";

export {
  DEFAULT_GAME_SETTINGS,
  type GameSettings,
} from "./types/settings.types";