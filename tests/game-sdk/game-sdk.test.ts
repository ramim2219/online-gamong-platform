import {
  beforeEach,
  afterEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  GameSDK,
  EventManager,
  StateManager,
  StorageAdapter,
  ScoreManager,
  SettingsManager,
  InputManager,
  type IGame,
} from "../../core/game-sdk";

describe("EventManager", () => {
  it("emits events", () => {
    const events = new EventManager();

    const listener = vi.fn();

    events.on("high-score", listener);

    events.emit("high-score", 100);

    expect(listener).toHaveBeenCalledWith(100);
  });

  it("unsubscribes listeners", () => {
    const events = new EventManager();

    const listener = vi.fn();

    const unsubscribe = events.on(
      "high-score",
      listener
    );

    unsubscribe();

    events.emit("high-score", 100);

    expect(listener).not.toHaveBeenCalled();
  });

  it("runs once listeners only once", () => {
    const events = new EventManager();

    const listener = vi.fn();

    events.once("start", listener);

    events.emit("start", undefined);

    events.emit("start", undefined);

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("StateManager", () => {
  it("starts in idle state", () => {
    const state = new StateManager(
      new EventManager()
    );

    expect(state.current).toBe("idle");
  });

  it("rejects invalid transitions", () => {
    const state = new StateManager(
      new EventManager()
    );

    expect(
      state.transition("paused")
    ).toBe(false);

    expect(state.current).toBe("idle");
  });

  it("accepts valid transitions", () => {
    const state = new StateManager(
      new EventManager()
    );

    state.transition("initializing");

    state.transition("ready");

    state.transition("running");

    state.transition("paused");

    expect(state.current).toBe("paused");
  });
});

describe("StorageAdapter", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("stores and retrieves values", () => {
    const storage = new StorageAdapter("test");

    storage.set("score", 150);

    expect(storage.get("score", 0)).toBe(150);
  });

  it("returns fallback for missing data", () => {
    const storage = new StorageAdapter("test");

    expect(
      storage.get("missing", 0)
    ).toBe(0);
  });

  it("handles invalid JSON", () => {
    localStorage.setItem(
      "test:score",
      "invalid-json"
    );

    const storage = new StorageAdapter("test");

    expect(storage.get("score", 0)).toBe(0);
  });
});

describe("ScoreManager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  function createScoreManager() {
    return new ScoreManager(
      "test-game",
      new StorageAdapter("test"),
      new EventManager()
    );
  }

  it("adds score correctly", () => {
    const score = createScoreManager();

    score.add(10);

    score.add(20);

    expect(score.current).toBe(30);

    expect(score.highScore).toBe(30);
  });

  it("preserves high score after restart", () => {
    const score = createScoreManager();

    score.add(100);

    score.reset();

    expect(score.current).toBe(0);

    expect(score.highScore).toBe(100);
  });

  it("persists high score", () => {
    const score = createScoreManager();

    score.add(200);

    const restored = createScoreManager();

    expect(restored.highScore).toBe(200);
  });

  it("rejects invalid score values", () => {
    const score = createScoreManager();

    score.add(Number.NaN);

    expect(score.current).toBe(0);
  });
});

describe("SettingsManager", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("normalizes volume values", () => {
    const settings = new SettingsManager(
      new StorageAdapter("test"),
      new EventManager()
    );

    settings.update({
      soundVolume: 5,
      musicVolume: -1,
    });

    expect(
      settings.current.soundVolume
    ).toBe(1);

    expect(
      settings.current.musicVolume
    ).toBe(0);
  });
});

describe("InputManager", () => {
  it("tracks virtual input", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.setEnabled(true);

    input.press("up");

    expect(input.isPressed("up")).toBe(true);

    input.release("virtual:up");

    expect(input.isPressed("up")).toBe(false);
  });

  it("supports multiple input sources", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.setEnabled(true);

    input.press("up", "keyboard:KeyW");

    input.press("up", "touch:up");

    input.release("keyboard:KeyW");

    expect(input.isPressed("up")).toBe(true);

    input.release("touch:up");

    expect(input.isPressed("up")).toBe(false);
  });
});

describe("GameSDK Lifecycle", () => {
  let sdk: GameSDK;

  let game: IGame;

  let container: HTMLDivElement;

  beforeEach(() => {
    localStorage.clear();

    container = document.createElement("div");

    document.body.appendChild(container);

    sdk = new GameSDK({
      gameId: "sdk-test-game",
      container,
      autoPauseOnBlur: false,
    });

    game = {
      initialize: vi.fn(),

      start: vi.fn(),

      pause: vi.fn(),

      resume: vi.fn(),

      restart: vi.fn(),

      destroy: vi.fn(),
    };
  });

  afterEach(() => {
    sdk.destroy();

    container.remove();
  });

  it("initializes a game", async () => {
    await sdk.initialize(game);

    expect(sdk.state.current).toBe("ready");
  });

  it("starts a game", async () => {
    await sdk.initialize(game);

    sdk.start();

    expect(sdk.state.current).toBe("running");

    expect(game.start).toHaveBeenCalledOnce();
  });

  it("pauses and resumes", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.pause();

    expect(sdk.state.current).toBe("paused");

    sdk.resume();

    expect(sdk.state.current).toBe("running");
  });

  it("handles game over", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.score.add(100);

    const result = sdk.gameOver();

    expect(sdk.state.current).toBe("game-over");

    expect(result?.score).toBe(100);

    expect(result?.highScore).toBe(100);
  });

  it("restarts and preserves high score", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.score.add(500);

    sdk.gameOver();

    sdk.restart();

    expect(sdk.state.current).toBe("running");

    expect(sdk.score.current).toBe(0);

    expect(sdk.score.highScore).toBe(500);
  });

  it("destroys a game only once", async () => {
    await sdk.initialize(game);

    sdk.destroy();

    sdk.destroy();

    expect(sdk.state.current).toBe("destroyed");

    expect(game.destroy).toHaveBeenCalledOnce();
  });

  it("handles initialization errors", async () => {
    const failingGame: IGame = {
      ...game,

      initialize: () => {
        throw new Error("Initialization failed");
      },
    };

    await expect(
      sdk.initialize(failingGame)
    ).rejects.toThrow("Initialization failed");

    expect(sdk.state.current).toBe("error");
  });
});