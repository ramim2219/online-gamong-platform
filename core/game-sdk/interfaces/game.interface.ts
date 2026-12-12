import type { GameSDK } from "../GameSDK";

export interface IGame {
  initialize(
    container: HTMLElement,
    sdk: GameSDK,
    signal: AbortSignal
  ): void | Promise<void>;

  start(): void;

  pause(): void;

  resume(): void;

  restart(): void;

  destroy(): void;
}