import Phaser from "phaser";

import type {
  GameSDK,
  GameAction,
} from "@/core/game-sdk";

export abstract class BaseGameScene extends Phaser.Scene {
  private sdkInstance: GameSDK | null = null;

  private readyCallback: (() => void) | null = null;

  private errorCallback:
    ((error: unknown) => void) | null = null;

  private initializationSignal:
    AbortSignal | null = null;

  constructor(key: string) {
    super({ key });
  }

  bindSDK(
    sdk: GameSDK,
    signal: AbortSignal,
    onReady: () => void,
    onError: (error: unknown) => void
  ): void {
    this.sdkInstance = sdk;

    this.initializationSignal = signal;

    this.readyCallback = onReady;

    this.errorCallback = onError;
  }

  protected get sdk(): GameSDK {
    if (!this.sdkInstance) {
      throw new Error(
        "Game SDK has not been attached."
      );
    }

    return this.sdkInstance;
  }

  protected get isRunning(): boolean {
    return this.sdk.state.is("running");
  }

  protected isActionPressed(
    action: GameAction
  ): boolean {
    return this.sdk.input.isPressed(action);
  }

  protected addScore(points: number): void {
    if (this.isRunning) {
      this.sdk.score.add(points);
    }
  }

  protected finishGame(): void {
    if (this.isRunning) {
      this.sdk.gameOver();
    }
  }

  create(): void {
    if (this.initializationSignal?.aborted) {
      return;
    }

    try {
      this.createGame();

      this.readyCallback?.();
    } catch (error) {
      this.errorCallback?.(error);
    } finally {
      this.readyCallback = null;

      this.errorCallback = null;
    }
  }

  update(time: number, delta: number): void {
    if (!this.isRunning) {
      return;
    }

    this.updateGame(time, delta);
  }

  public abstract resetGame(): void;

  protected abstract createGame(): void;

  protected abstract updateGame(
    time: number,
    delta: number
  ): void;
}