
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const mocks = vi.hoisted(() => ({
  createGame: vi.fn(),
}));

vi.mock("@/games/rolling-ball-3d", () => ({
  createRollingBallGame: mocks.createGame,
}));

import {
  GameLoader,
  GameLoaderError,
} from "@/core/game-loader";

function createMockGame() {
  return {
    initialize: vi.fn(),
    start: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    restart: vi.fn(),
    destroy: vi.fn(),
  };
}

describe("Dynamic Game Loader", () => {
  beforeEach(() => {
    GameLoader.clearCache();

    mocks.createGame.mockReset();

    mocks.createGame.mockImplementation(
      createMockGame
    );
  });

  it("loads a game by slug", async () => {
    const loaded = await GameLoader.load(
      "rolling-ball-3d"
    );

    expect(loaded.game).toBeDefined();

    expect(loaded.entry.engine).toBe(
      "threejs"
    );
  });

  it("loads a game by ID", async () => {
    const loaded = await GameLoader.load(
      "game-004"
    );

    expect(loaded.entry.slug).toBe(
      "rolling-ball-3d"
    );
  });

  it("creates fresh game instances", async () => {
    const first = await GameLoader.load(
      "game-004"
    );

    const second = await GameLoader.load(
      "game-004"
    );

    expect(first.game).not.toBe(
      second.game
    );

    expect(
      mocks.createGame
    ).toHaveBeenCalledTimes(2);
  });

  it("does not initialize or start automatically", async () => {
    const loaded = await GameLoader.load(
      "game-004"
    );

    expect(
      loaded.game.initialize
    ).not.toHaveBeenCalled();

    expect(
      loaded.game.start
    ).not.toHaveBeenCalled();
  });

  it("rejects unknown games", async () => {
    await expect(
      GameLoader.load("unknown-game")
    ).rejects.toMatchObject({
      code: "GAME_NOT_FOUND",
    });
  });

  it("rejects unfinished games", async () => {
    await expect(
      GameLoader.load("snake")
    ).rejects.toMatchObject({
      code: "GAME_NOT_FOUND",
    });
  });

  it("accepts the expected engine", async () => {
    const loaded = await GameLoader.load(
      "game-004",
      {
        expectedEngine: "threejs",
      }
    );

    expect(loaded.game).toBeDefined();
  });

  it("rejects an engine mismatch", async () => {
    await expect(
      GameLoader.load("game-004", {
        expectedEngine: "phaser",
      })
    ).rejects.toMatchObject({
      code: "ENGINE_MISMATCH",
    });

    expect(
      mocks.createGame
    ).not.toHaveBeenCalled();
  });

  it("rejects an aborted request", async () => {
    const controller =
      new AbortController();

    controller.abort();

    await expect(
      GameLoader.load("game-004", {
        signal: controller.signal,
      })
    ).rejects.toMatchObject({
      code: "LOAD_ABORTED",
    });

    expect(
      mocks.createGame
    ).not.toHaveBeenCalled();
  });

  it("handles cancellation during loading", async () => {
    const controller =
      new AbortController();

    const pending = GameLoader.load(
      "game-004",
      {
        signal: controller.signal,
      }
    );

    controller.abort();

    await expect(
      pending
    ).rejects.toMatchObject({
      code: "LOAD_ABORTED",
    });

    expect(
      mocks.createGame
    ).not.toHaveBeenCalled();
  });

  it("handles factory errors", async () => {
    mocks.createGame.mockImplementationOnce(
      () => {
        throw new Error(
          "Game creation failed"
        );
      }
    );

    await expect(
      GameLoader.load("game-004")
    ).rejects.toMatchObject({
      code: "GAME_CREATION_FAILED",
    });
  });

  it("supports retry after factory failure", async () => {
    mocks.createGame.mockImplementationOnce(
      () => {
        throw new Error("Temporary failure");
      }
    );

    await expect(
      GameLoader.load("game-004")
    ).rejects.toBeInstanceOf(
      GameLoaderError
    );

    const loaded = await GameLoader.load(
      "game-004"
    );

    expect(loaded.game).toBeDefined();
  });

  it("supports clearing the factory cache", async () => {
    await GameLoader.load("game-004");

    GameLoader.clearCache("game-004");

    const loaded = await GameLoader.load(
      "game-004"
    );

    expect(loaded.game).toBeDefined();
  });

  it("creates separate instances for concurrent requests", async () => {
    const [first, second] =
      await Promise.all([
        GameLoader.load("game-004"),
        GameLoader.load("rolling-ball-3d"),
      ]);

    expect(first.game).not.toBe(
      second.game
    );
  });
});
