
import type { GameEngine } from "@/types/game";

import {
  getGameRegistryEntry,
} from "./registry/game-registry";

import type {
  GameFactory,
  GameLoaderErrorCode,
  LoadedGame,
} from "./types/game-loader.types";

export class GameLoaderError extends Error {
  constructor(
    public readonly code: GameLoaderErrorCode,

    message: string,

    public readonly originalError?: unknown
  ) {
    super(message);

    this.name = "GameLoaderError";
  }
}

export interface GameLoadOptions {
  signal?: AbortSignal;

  expectedEngine?: GameEngine;
}

export class GameLoader {
  private static readonly factoryCache =
    new Map<string, Promise<GameFactory>>();

  private static ensureNotAborted(
    signal?: AbortSignal
  ): void {
    if (signal?.aborted) {
      throw new GameLoaderError(
        "LOAD_ABORTED",
        "Game loading was cancelled."
      );
    }
  }

  static async load(
    identifier: string,

    options: GameLoadOptions = {}
  ): Promise<LoadedGame> {
    const {
      signal,
      expectedEngine,
    } = options;

    this.ensureNotAborted(signal);

    const entry =
      getGameRegistryEntry(identifier);

    if (!entry) {
      throw new GameLoaderError(
        "GAME_NOT_FOUND",
        `Game "${identifier}" is not registered.`
      );
    }

    if (
      expectedEngine &&
      entry.engine !== expectedEngine
    ) {
      throw new GameLoaderError(
        "ENGINE_MISMATCH",
        `Unexpected engine for "${entry.slug}".`
      );
    }

    let factory: GameFactory;

    try {
      let pending =
        this.factoryCache.get(entry.id);

      if (!pending) {
        pending = Promise.resolve()
          .then(() => entry.load());

        this.factoryCache.set(
          entry.id,
          pending
        );
      }

      try {
        factory = await pending;
      } catch (error) {
        if (
          this.factoryCache.get(entry.id) ===
          pending
        ) {
          this.factoryCache.delete(entry.id);
        }

        throw error;
      }
    } catch (error) {
      this.ensureNotAborted(signal);

      throw new GameLoaderError(
        "GAME_LOAD_FAILED",
        `Failed to load "${entry.slug}".`,
        error
      );
    }

    this.ensureNotAborted(signal);

    try {
      const game = factory();

      return {
        entry,
        game,
      };
    } catch (error) {
      throw new GameLoaderError(
        "GAME_CREATION_FAILED",
        `Failed to create "${entry.slug}".`,
        error
      );
    }
  }

  static clearCache(
    identifier?: string
  ): void {
    if (identifier === undefined) {
      this.factoryCache.clear();

      return;
    }

    const entry =
      getGameRegistryEntry(identifier);

    if (entry) {
      this.factoryCache.delete(entry.id);
    }
  }
}
