
import {
  describe,
  expect,
  it,
} from "vitest";

import {
  getRegisteredGames,
  getGameRegistryEntry,
  isGameRegistered,
} from "@/core/game-loader";

import { games } from "@/data/games";

describe("Game Runtime Registry", () => {
  it("registers Rolling Ball 3D and Color Sort Puzzle", () => {
    expect(isGameRegistered("rolling-ball-3d")).toBe(true);
    expect(isGameRegistered("color-sort-puzzle")).toBe(true);
    expect(isGameRegistered("bus-driving-3d")).toBe(true);
  });

  it("registers Color Sort Puzzle with the DOM engine", () => {
    const entry = getGameRegistryEntry("color-sort-puzzle");

    expect(entry?.id).toBe("game-007");
    expect(entry?.engine).toBe("dom");
    expect(entry?.config.inputMode).toBe("pointer");
  });


  it("finds a game by ID", () => {
    const entry =
      getGameRegistryEntry("game-004");

    expect(entry?.slug).toBe(
      "rolling-ball-3d"
    );
  });

  it("finds a game by slug", () => {
    const entry =
      getGameRegistryEntry(
        "rolling-ball-3d"
      );

    expect(entry?.id).toBe("game-004");
  });

  it("selects the correct engine", () => {
    const entry =
      getGameRegistryEntry("game-004");

    expect(entry?.engine).toBe("threejs");
  });

  it("returns runtime configuration", () => {
    const entry =
      getGameRegistryEntry("game-004");

    expect(
      entry?.config.durationSeconds
    ).toBe(90);

    expect(
      entry?.config.inputMode
    ).toBe("joystick");
  });

  it("rejects unknown games", () => {
    expect(
      getGameRegistryEntry("unknown-game")
    ).toBeUndefined();
  });

  it("does not register unfinished games", () => {
    expect(
      isGameRegistered("snake")
    ).toBe(true);

    expect(
      isGameRegistered("2048")
    ).toBe(false);

    expect(
      isGameRegistered("sort-flow-3d")
    ).toBe(false);

    expect(
      isGameRegistered("block-puzzle")
    ).toBe(false);

    expect(
      isGameRegistered("car-racing-3d")
    ).toBe(false);
  });

  it("returns all registered games", () => {
    expect(
      getRegisteredGames()
    ).toHaveLength(4);
  });

  it("has unique IDs and slugs", () => {
    const entries = getRegisteredGames();

    expect(
      new Set(
        entries.map((entry) => entry.id)
      ).size
    ).toBe(entries.length);

    expect(
      new Set(
        entries.map((entry) => entry.slug)
      ).size
    ).toBe(entries.length);
  });

  it("matches catalog metadata", () => {
    for (const entry of getRegisteredGames()) {
      const game = games.find(
        (item) => item.id === entry.id
      );

      expect(game).toBeDefined();

      expect(game?.slug).toBe(entry.slug);

      expect(game?.engine).toBe(entry.engine);
    }
  });
});
