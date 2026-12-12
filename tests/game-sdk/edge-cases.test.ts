import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  GameSDK,
  EventManager,
  InputManager,
  StateManager,
  ScoreManager,
  StorageAdapter,
  SettingsManager,
  AudioManager,
  type IGame,
} from "../../core/game-sdk";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("EventManager Edge Cases", () => {
  it("skips listeners removed during dispatch", () => {
    const events = new EventManager();

    const listener = vi.fn();

    let unsubscribe: () => void = () => {};

    events.on("start", () => unsubscribe());

    unsubscribe = events.on("start", listener);

    events.emit("start", undefined);

    expect(listener).not.toHaveBeenCalled();
  });

  it("stops dispatch after clear", () => {
    const events = new EventManager();

    const listener = vi.fn();

    events.on("start", () => events.clear());

    events.on("start", listener);

    events.emit("start", undefined);

    expect(listener).not.toHaveBeenCalled();
  });

  it("handles recursive once events", () => {
    const events = new EventManager();

    const listener = vi.fn(() => {
      events.emit("start", undefined);
    });

    events.once("start", listener);

    events.emit("start", undefined);

    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe("StateManager Edge Cases", () => {
  it("cannot leave destroyed state", () => {
    const state = new StateManager(
      new EventManager()
    );

    state.transition("destroyed");

    expect(state.transition("running")).toBe(false);

    expect(state.current).toBe("destroyed");
  });
});

describe("InputManager Edge Cases", () => {
  it("blocks input when disabled", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.press("up");

    expect(input.isPressed("up")).toBe(false);
  });

  it("clears pressed actions when disabled", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.setEnabled(true);

    input.press("left");

    input.setEnabled(false);

    expect(input.isPressed("left")).toBe(false);
  });

  it("blocks gameplay input in pause-only mode", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.setPauseOnly();

    input.press("up");
    input.press("jump");
    input.press("action");

    expect(input.isPressed("up")).toBe(false);
    expect(input.isPressed("jump")).toBe(false);
    expect(input.isPressed("action")).toBe(false);
  });

  it("allows pause action in pause-only mode", () => {
    const input = new InputManager(
      new EventManager()
    );

    input.setPauseOnly();

    input.press("pause");

    expect(input.isPressed("pause")).toBe(true);
  });

  it("removes keyboard listeners after destroy", () => {
    const input = new InputManager(
      new EventManager()
    );

    const container = document.createElement("div");

    input.attach(container);

    input.destroy();

    input.setEnabled(true);

    container.dispatchEvent(
      new KeyboardEvent("keydown", {
        code: "KeyW",
        bubbles: true,
      })
    );

    expect(input.isPressed("up")).toBe(false);
  });
});

describe("ScoreManager Edge Cases", () => {
  it("clamps negative scores to zero", () => {
    const score = new ScoreManager(
      "test",
      new StorageAdapter("test"),
      new EventManager()
    );

    score.set(-100);

    expect(score.current).toBe(0);
  });

  it("normalizes decimal scores", () => {
    const score = new ScoreManager(
      "test",
      new StorageAdapter("test"),
      new EventManager()
    );

    score.set(15.75);

    expect(score.current).toBe(15);
  });

  it("clamps oversized saved high scores", () => {
    const storage = new StorageAdapter("test");

    storage.set(
      "high-score:test",
      Number.MAX_VALUE
    );

    const score = new ScoreManager(
      "test",
      storage,
      new EventManager()
    );

    expect(score.highScore).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });
});

describe("StorageAdapter Edge Cases", () => {
  it("reads updated values from another instance", () => {
    const first = new StorageAdapter("test");
    const second = new StorageAdapter("test");

    first.set("score", 100);

    second.set("score", 200);

    expect(first.get("score", 0)).toBe(200);
  });

  it("uses memory when localStorage fails", () => {
    vi.spyOn(
      Storage.prototype,
      "setItem"
    ).mockImplementation(() => {
      throw new Error("Storage unavailable");
    });

    const storage = new StorageAdapter("test");

    expect(storage.set("score", 100)).toBe(false);

    expect(storage.get("score", 0)).toBe(100);
  });

  it("removes stored values", () => {
    const storage = new StorageAdapter("test");

    storage.set("score", 100);

    storage.remove("score");

    expect(storage.get("score", 0)).toBe(0);
  });
});

describe("SettingsManager Edge Cases", () => {
  it("rejects invalid saved settings", () => {
    const storage = new StorageAdapter("test");

    storage.set("settings", {
      soundEnabled: "invalid",
      soundVolume: "invalid",
      musicVolume: 10,
    });

    const settings = new SettingsManager(
      storage,
      new EventManager()
    );

    expect(settings.current.soundEnabled).toBe(true);

    expect(settings.current.soundVolume).toBe(0.8);

    expect(settings.current.musicVolume).toBe(1);
  });
});

describe("AudioManager Edge Cases", () => {
  it("does not play sound while suspended", async () => {
    const events = new EventManager();

    const settings = new SettingsManager(
      new StorageAdapter("test"),
      events
    );

    const audio = new AudioManager(settings, events);

    const play = vi.spyOn(
      HTMLMediaElement.prototype,
      "play"
    ).mockResolvedValue(undefined);

    audio.registerSound("test", "/test.mp3");

    await audio.playSound("test");

    expect(play).not.toHaveBeenCalled();

    audio.destroy();
  });

  it("requests music playback only once", async () => {
    const events = new EventManager();

    const settings = new SettingsManager(
      new StorageAdapter("test"),
      events
    );

    const play = vi.spyOn(
      HTMLMediaElement.prototype,
      "play"
    ).mockResolvedValue(undefined);

    vi.spyOn(
      HTMLMediaElement.prototype,
      "pause"
    ).mockImplementation(() => {});

    vi.spyOn(
      HTMLMediaElement.prototype,
      "load"
    ).mockImplementation(() => {});

    const audio = new AudioManager(settings, events);

    audio.resume();

    await audio.playMusic("/test.mp3");

    expect(play).toHaveBeenCalledTimes(1);

    audio.destroy();
  });
});

describe("GameSDK Lifecycle Edge Cases", () => {
  let sdk: GameSDK;
  let game: IGame;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");

    document.body.appendChild(container);

    sdk = new GameSDK({
      gameId: "edge-test",
      container,
      autoPauseOnBlur: true,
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

  it("rejects duplicate initialization", async () => {
    await sdk.initialize(game);

    await expect(
      sdk.initialize(game)
    ).rejects.toThrow();

    expect(game.initialize).toHaveBeenCalledOnce();
  });

  it("cannot start after destroy", async () => {
    await sdk.initialize(game);

    sdk.destroy();

    sdk.start();

    expect(game.start).not.toHaveBeenCalled();

    expect(sdk.state.current).toBe("destroyed");
  });

  it("blocks gameplay input while paused", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.pause();

    sdk.input.press("left");

    expect(sdk.input.isPressed("left")).toBe(false);
  });

  it("resumes through the pause action", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.pause();

    sdk.input.press("pause");

    expect(sdk.state.current).toBe("running");
  });

  it("handles game over from paused state", async () => {
    await sdk.initialize(game);

    sdk.start();

    sdk.pause();

    const result = sdk.gameOver();

    expect(result).not.toBeNull();

    expect(sdk.state.current).toBe("game-over");
  });

  it("automatically pauses on window blur", async () => {
    await sdk.initialize(game);

    sdk.start();

    window.dispatchEvent(new Event("blur"));

    expect(sdk.state.current).toBe("paused");
  });

  it("aborts pending initialization on destroy", async () => {
    let signal: AbortSignal | undefined;

    let finish: () => void = () => {};

    game.initialize = (_, __, abortSignal) => {
      signal = abortSignal;

      return new Promise<void>((resolve) => {
        finish = resolve;
      });
    };

    const ready = vi.fn();

    sdk.events.on("ready", ready);

    const pending = sdk.initialize(game);

    sdk.destroy();

    expect(signal?.aborted).toBe(true);

    finish();

    await pending;

    expect(sdk.state.current).toBe("destroyed");

    expect(ready).not.toHaveBeenCalled();

    expect(game.destroy).toHaveBeenCalledOnce();
  });
});