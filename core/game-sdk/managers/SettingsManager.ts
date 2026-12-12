import {
  DEFAULT_GAME_SETTINGS,
  type GameSettings,
} from "../types/settings.types";

import type { StorageAdapter } from "../storage/StorageAdapter";

import type { EventManager } from "./EventManager";

function normalizeVolume(
  value: unknown,
  fallback: number
): number {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return fallback;
  }

  return Math.min(1, Math.max(0, value));
}

function normalizeSettings(
  value: unknown
): GameSettings {
  const settings =
    value && typeof value === "object"
      ? (value as Partial<GameSettings>)
      : {};

  return {
    soundEnabled:
      typeof settings.soundEnabled === "boolean"
        ? settings.soundEnabled
        : DEFAULT_GAME_SETTINGS.soundEnabled,

    musicEnabled:
      typeof settings.musicEnabled === "boolean"
        ? settings.musicEnabled
        : DEFAULT_GAME_SETTINGS.musicEnabled,

    soundVolume: normalizeVolume(
      settings.soundVolume,
      DEFAULT_GAME_SETTINGS.soundVolume
    ),

    musicVolume: normalizeVolume(
      settings.musicVolume,
      DEFAULT_GAME_SETTINGS.musicVolume
    ),
  };
}

export class SettingsManager {
  private settings: GameSettings;

  constructor(
    private readonly storage: StorageAdapter,
    private readonly events: EventManager
  ) {
    const saved = this.storage.get<unknown>(
      "settings",
      DEFAULT_GAME_SETTINGS
    );

    this.settings = normalizeSettings(saved);
  }

  get current(): GameSettings {
    return { ...this.settings };
  }

  update(changes: Partial<GameSettings>): void {
    this.settings = normalizeSettings({
      ...this.settings,
      ...changes,
    });

    this.storage.set("settings", this.settings);

    this.events.emit(
      "settings-change",
      this.current
    );
  }

  reset(): void {
    this.update({ ...DEFAULT_GAME_SETTINGS });
  }
}