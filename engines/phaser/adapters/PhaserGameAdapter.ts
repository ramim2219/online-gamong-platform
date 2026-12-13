import Phaser from "phaser";

import type {
  GameSDK,
  IGame,
} from "@/core/game-sdk";

import type {
  BaseGameScene,
} from "../scenes/BaseGameScene";

import type {
  PhaserAdapterOptions,
} from "../types/phaser.types";

import {
  createPhaserConfig,
} from "../config/phaser.config";

export class PhaserGameAdapter implements IGame {
  private game: Phaser.Game | null = null;

  private scene: BaseGameScene | null = null;

  private mount: HTMLDivElement | null = null;

  private observer: ResizeObserver | null = null;

  private destroyed = false;

  private initialized = false;

  private cancelInitialization:
    (() => void) | null = null;

  constructor(
    private readonly options: PhaserAdapterOptions
  ) {}

  async initialize(
    container: HTMLElement,
    sdk: GameSDK,
    signal: AbortSignal
  ): Promise<void> {
    if (this.initialized || this.destroyed) {
      throw new Error(
        "Phaser adapter cannot be initialized again."
      );
    }

    if (signal.aborted) {
      this.destroy();
      return;
    }

    this.initialized = true;

    const mount = document.createElement("div");

    mount.style.width = "100%";
    mount.style.height = "100%";
    mount.style.position = "relative";
    mount.style.overflow = "hidden";

    container.appendChild(mount);

    this.mount = mount;

    try {
      const scene = this.options.createScene();

      this.scene = scene;

      await new Promise<void>((resolve, reject) => {
        let settled = false;

        const cleanup = () => {
          if (timeout !== undefined) {
            clearTimeout(timeout);
          }

          signal.removeEventListener(
            "abort",
            handleAbort
          );

          this.cancelInitialization = null;
        };

        const complete = () => {
          if (settled) {
            return;
          }

          settled = true;

          cleanup();

          resolve();
        };

        const fail = (error: unknown) => {
          if (settled) {
            return;
          }

          settled = true;

          cleanup();

          reject(error);
        };

        const handleAbort = () => {
          complete();

          this.destroy();
        };

        this.cancelInitialization = complete;

        signal.addEventListener(
          "abort",
          handleAbort,
          { once: true }
        );

        const timeout = setTimeout(() => {
          fail(
            new Error(
              "Phaser initialization timed out."
            )
          );
        }, this.options.initializationTimeout ?? 15000);

        try {
          scene.bindSDK(
            sdk,
            signal,
            complete,
            fail
          );

          const config = createPhaserConfig(
            mount,
            scene,
            this.options.config
          );

          this.game = new Phaser.Game(config);

          if (signal.aborted) {
            handleAbort();
          }
        } catch (error) {
          fail(error);
        }
      });

      if (signal.aborted || this.destroyed) {
        this.destroy();

        return;
      }

      if (typeof ResizeObserver !== "undefined") {
        this.observer = new ResizeObserver(() => {
          if (!this.destroyed) {
            this.game?.scale.refresh();
          }
        });

        this.observer.observe(mount);
      }
    } catch (error) {
      this.destroy();

      throw error;
    }
  }

  start(): void {
    if (this.destroyed) {
      return;
    }

    this.scene?.resetGame();
  }

  pause(): void {
    if (this.destroyed) {
      return;
    }

    // BaseGameScene blocks gameplay updates
    // while the SDK is not running.
  }

  resume(): void {
    if (this.destroyed) {
      return;
    }

    // SDK state allows gameplay updates again.
  }

  restart(): void {
    if (this.destroyed) {
      return;
    }

    this.scene?.resetGame();
  }

  destroy(): void {
    if (this.destroyed) {
      return;
    }

    this.destroyed = true;

    this.cancelInitialization?.();

    this.cancelInitialization = null;

    this.observer?.disconnect();

    this.observer = null;

    const game = this.game;

    this.game = null;

    this.scene = null;

    try {
      game?.destroy(true, false);
    } finally {
      this.mount?.remove();

      this.mount = null;
    }
  }
}