
import type { IGame } from "@/core/game-sdk";

import type { GameEngine } from "@/types/game";

export type GameFactory = () => IGame;

export type GameInputMode =
  | "keyboard"
  | "joystick"
  | "swipe"
  | "drag"
  | "pointer";

export interface GameRuntimeConfig {
  durationSeconds?: number;

  aspectRatio: number;

  inputMode: GameInputMode;

  autoFullscreenOnMobile: boolean;

  autoPauseOnBlur: boolean;
}

export interface GameRegistryEntry {
  readonly id: string;

  readonly slug: string;

  readonly engine: GameEngine;

  readonly config: Readonly<GameRuntimeConfig>;

  readonly load: () => Promise<GameFactory>;
}

export interface LoadedGame {
  readonly entry: GameRegistryEntry;

  readonly game: IGame;
}

export type GameLoaderErrorCode =
  | "GAME_NOT_FOUND"
  | "GAME_LOAD_FAILED"
  | "GAME_CREATION_FAILED"
  | "ENGINE_MISMATCH"
  | "LOAD_ABORTED";
