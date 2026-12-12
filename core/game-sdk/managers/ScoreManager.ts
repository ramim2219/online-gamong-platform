import type { GameScore } from "../types/game.types";

import type { StorageAdapter } from "../storage/StorageAdapter";

import type { EventManager } from "./EventManager";

export class ScoreManager {
  private currentScore = 0;

  private bestScore = 0;

  private newHighScore = false;

  private readonly storageKey: string;

  constructor(
    gameId: string,
    private readonly storage: StorageAdapter,
    private readonly events: EventManager
  ) {
    this.storageKey = `high-score:${gameId}`;

    const saved = this.storage.get<unknown>(
      this.storageKey,
      0
    );

    this.bestScore =
      typeof saved === "number" &&
      Number.isFinite(saved)
        ? Math.min(
            Number.MAX_SAFE_INTEGER,
            Math.max(0, Math.floor(saved))
          )
        : 0;
  }

  get current(): number {
    return this.currentScore;
  }

  get highScore(): number {
    return this.bestScore;
  }

  get isNewHighScore(): boolean {
    return this.newHighScore;
  }

  get snapshot(): GameScore {
    return {
      current: this.currentScore,
      highScore: this.bestScore,
    };
  }

  add(points: number): void {
    if (!Number.isFinite(points)) {
      return;
    }

    this.set(this.currentScore + points);
  }

  set(score: number): void {
    if (!Number.isFinite(score)) {
      return;
    }

    this.currentScore = Math.min(
      Number.MAX_SAFE_INTEGER,
      Math.max(0, Math.floor(score))
    );

    if (this.currentScore > this.bestScore) {
      this.bestScore = this.currentScore;

      this.newHighScore = true;

      this.storage.set(
        this.storageKey,
        this.bestScore
      );

      this.events.emit(
        "high-score",
        this.bestScore
      );
    }

    this.events.emit(
      "score-change",
      this.snapshot
    );
  }

  reset(): void {
    this.currentScore = 0;

    this.newHighScore = false;

    this.events.emit(
      "score-change",
      this.snapshot
    );
  }
}