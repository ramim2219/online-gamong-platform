import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  EventManager,
  ScoreManager,
  StorageAdapter,
} from "@/core/game-sdk";
import { getGameHighScore } from "@/core/storage";

describe("Game high-score storage integration", () => {
  const storage = new StorageAdapter();

  beforeEach(() => {
    localStorage.clear();
  });

  it("returns zero when no score has been saved", () => {
    expect(getGameHighScore("rolling-ball-3d")).toBe(0);
  });

  it("reads the same key used by GameSDK ScoreManager", () => {
    storage.set("high-score:rolling-ball-3d", 80);

    expect(getGameHighScore("rolling-ball-3d")).toBe(80);
  });

  it("reads a high score written by ScoreManager", () => {
    const scoreManager = new ScoreManager(
      "rolling-ball-3d",
      storage,
      new EventManager()
    );

    scoreManager.add(90);

    expect(getGameHighScore("rolling-ball-3d")).toBe(90);
  });

  it("keeps scores isolated by game slug", () => {
    storage.set("high-score:rolling-ball-3d", 80);
    storage.set("high-score:block-puzzle", 120);

    expect(getGameHighScore("rolling-ball-3d")).toBe(80);
    expect(getGameHighScore("block-puzzle")).toBe(120);
  });

  it("sanitizes invalid saved values", () => {
    storage.set("high-score:rolling-ball-3d", "not-a-score");

    expect(getGameHighScore("rolling-ball-3d")).toBe(0);
  });

  it("does not return negative scores", () => {
    storage.set("high-score:rolling-ball-3d", -10);

    expect(getGameHighScore("rolling-ball-3d")).toBe(0);
  });

  it("floors decimal scores", () => {
    storage.set("high-score:rolling-ball-3d", 12.8);

    expect(getGameHighScore("rolling-ball-3d")).toBe(12);
  });
});
