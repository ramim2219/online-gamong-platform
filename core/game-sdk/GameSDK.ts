import type { IGame } from "./interfaces/game.interface";

import type {
  GameSDKConfig,
  GameResult,
} from "./types/game.types";

import { EventManager } from "./managers/EventManager";
import { StateManager } from "./managers/StateManager";
import { ScoreManager } from "./managers/ScoreManager";
import { InputManager } from "./managers/InputManager";
import { AudioManager } from "./managers/AudioManager";
import { SettingsManager } from "./managers/SettingsManager";

import { StorageAdapter } from "./storage/StorageAdapter";

export class GameSDK {
  public readonly events: EventManager;

  public readonly state: StateManager;

  public readonly storage: StorageAdapter;

  public readonly score: ScoreManager;

  public readonly settings: SettingsManager;

  public readonly input: InputManager;

  public readonly audio: AudioManager;

  private game: IGame | null = null;

  private elapsedTime = 0;

  private startedAt: number | null = null;

  private listenersAttached = false;

  private disposing = false;
  private readonly initializationController =
  new AbortController();
  constructor(
    private readonly config: GameSDKConfig
  ) {
    this.events = new EventManager();

    this.state = new StateManager(this.events);

    this.storage = new StorageAdapter();

    this.settings = new SettingsManager(
      this.storage,
      this.events
    );

    this.score = new ScoreManager(
      config.gameId,
      this.storage,
      this.events
    );

    this.input = new InputManager(
      this.events,
      config.keyBindings
    );

    this.audio = new AudioManager(
      this.settings,
      this.events
    );

    this.events.on("input-down", (action) => {
      if (action === "pause") {
        this.togglePause();
      }
    });
  }

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.pause();
    }
  };

  private handleWindowBlur = (): void => {
    this.pause();
  };

  private attachListeners(): void {
    if (this.listenersAttached) {
      return;
    }

    this.input.attach(this.config.container);

    if (this.config.autoPauseOnBlur !== false) {
      document.addEventListener(
        "visibilitychange",
        this.handleVisibilityChange
      );

      window.addEventListener(
        "blur",
        this.handleWindowBlur
      );
    }

    this.listenersAttached = true;
  }

  private removeListeners(): void {
    if (!this.listenersAttached) {
      return;
    }

    document.removeEventListener(
      "visibilitychange",
      this.handleVisibilityChange
    );

    window.removeEventListener(
      "blur",
      this.handleWindowBlur
    );

    this.listenersAttached = false;
  }

  public reportError(error: unknown): void {
    if (this.disposing || !this.state.canTransition("error")) return;
    const normalized =
      error instanceof Error
        ? error
        : new Error(String(error));

    this.stopTimer();

    this.input.setEnabled(false);

    this.audio.pause();

    this.initializationController.abort();
    this.removeListeners();
    const game = this.game;
    this.game = null;
    this.state.transition("error");
    try {
      game?.destroy();
    } catch (cleanupError) {
      console.error("Game cleanup failed", cleanupError);
    }
    this.events.emit("error", normalized);
  }

  private startTimer(): void {
    if (this.startedAt === null) {
      this.startedAt = performance.now();
    }
  }

  private stopTimer(): void {
    if (this.startedAt !== null) {
      this.elapsedTime +=
        performance.now() - this.startedAt;

      this.startedAt = null;
    }
  }

  get duration(): number {
    const runningTime =
      this.startedAt === null
        ? 0
        : performance.now() - this.startedAt;

    return Math.floor(
      this.elapsedTime + runningTime
    );
  }

  async initialize(game: IGame): Promise<void> {
    if (!this.state.canTransition("initializing")) {
      throw new Error(
        "GameSDK can only be initialized once."
      );
    }

    this.game = game;
    this.state.transition("initializing");

    if (
      this.disposing ||
      !this.state.is("initializing")
    ) {
      return;
    }

    const signal =
      this.initializationController.signal;

    try {
      await game.initialize(
        this.config.container,
        this,
        signal
      );

      if (
        signal.aborted ||
        this.disposing ||
        !this.state.is("initializing")
      ) {
        return;
      }

      this.attachListeners();

      this.state.transition("ready");

      if (this.state.is("ready")) {
        this.events.emit("ready", undefined);
      }
    } catch (error) {
      if (signal.aborted) {
        return;
      }

      if (!this.state.is("destroyed")) {
        this.reportError(error);
      }

      throw error;
    }
  }

  start(): void {
    if (
      !this.game ||
      !this.state.is("ready")
    ) {
      return;
    }

    try {
      this.elapsedTime = 0;

      this.score.reset();
      if (!this.game || !this.state.is("ready")) return;

      this.state.transition("running");
      if (!this.game || !this.state.is("running")) return;

      this.startTimer();

      this.input.setEnabled(true);

      this.audio.resume();

      this.game.start();

      if (this.state.is("running")) {
        this.events.emit("start", undefined);
      }
    } catch (error) {
      this.reportError(error);
    }
  }

  pause(): void {
    if (
      !this.game ||
      !this.state.is("running") ||
      this.disposing
    ) {
      return;
    }

    try {
      this.stopTimer();

      this.state.transition("paused");
      if (!this.game || !this.state.is("paused")) return;

      this.input.setPauseOnly();

      this.audio.pause();

      this.game.pause();

      if (this.state.is("paused")) {
        this.events.emit("pause", undefined);
      }
    } catch (error) {
      this.reportError(error);
    }
  }

  resume(): void {
    if (
      !this.game ||
      !this.state.is("paused")
    ) {
      return;
    }

    try {
      this.input.clear();
      if (!this.game || !this.state.is("paused")) return;

      this.state.transition("running");
      if (!this.game || !this.state.is("running")) return;

      this.startTimer();

      this.input.setEnabled(true);

      this.audio.resume();

      this.game.resume();

      if (this.state.is("running")) {
        this.events.emit("resume", undefined);
      }
    } catch (error) {
      this.reportError(error);
    }
  }

  togglePause(): void {
    if (this.state.is("running")) {
      this.pause();
    } else if (this.state.is("paused")) {
      this.resume();
    }
  }

  restart(): void {
    if (!this.game) {
      return;
    }

    const allowed =
      this.state.is("running") ||
      this.state.is("paused") ||
      this.state.is("game-over");

    if (!allowed) {
      return;
    }

    try {
      this.stopTimer();

      this.elapsedTime = 0;

      this.input.clear();

      this.audio.pause();

      this.score.reset();

      if (!this.game || this.state.is("destroyed") || this.state.is("error")) return;
      if (!this.state.is("running")) {
        this.state.transition("running");
      }
      if (!this.game || !this.state.is("running")) return;

      this.startTimer();

      this.input.setEnabled(true);

      this.audio.resume();

      this.game.restart();

      if (this.state.is("running")) {
        this.events.emit("restart", undefined);
      }
    } catch (error) {
      this.reportError(error);
    }
  }

  gameOver(): GameResult | null {
    if (
      !this.game ||
      (
        !this.state.is("running") &&
        !this.state.is("paused")
      )
    ) {
      return null;
    }

    try {
      this.stopTimer();

      this.state.transition("game-over");
      if (!this.game || !this.state.is("game-over")) return null;

      this.input.setEnabled(false);

      this.audio.pause();

      this.game.pause();

      const result: GameResult = {
        gameId: this.config.gameId,

        score: this.score.current,

        highScore: this.score.highScore,

        isNewHighScore:
          this.score.isNewHighScore,

        duration: this.duration,
      };

      this.events.emit("game-over", result);

      return result;
    } catch (error) {
      this.reportError(error);

      return null;
    }
  }

  destroy(): void {
    if (
      this.state.is("destroyed") ||
      this.disposing
    ) {
      return;
    }

    this.disposing = true;
    this.initializationController.abort();
    this.stopTimer();

    this.removeListeners();

    this.input.destroy();

    this.audio.destroy();

    try {
      this.game?.destroy();
    } catch (error) {
      this.events.emit(
        "error",
        error instanceof Error
          ? error
          : new Error(String(error))
      );
    } finally {
      this.game = null;

      this.state.transition("destroyed");

      this.events.emit("destroy", undefined);

      this.events.clear();

      this.disposing = false;
    }
  }
}