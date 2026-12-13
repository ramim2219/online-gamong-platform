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
} from "../../core/game-sdk";

import {
  PhaserGameAdapter,
} from "../../engines/phaser/adapters/PhaserGameAdapter";

import type {
  BaseGameScene,
} from "../../engines/phaser/scenes/BaseGameScene";

const mocks = vi.hoisted(() => ({
  destroy: vi.fn(),

  refresh: vi.fn(),

  autoReady: true,

  constructorError: false,

  createGame: vi.fn(),
}));

vi.mock("phaser", () => ({
  default: {
    AUTO: 0,

    Scale: {
      FIT: 3,

      CENTER_BOTH: 1,
    },

    Game: class MockGame {
      scale = {
        refresh: mocks.refresh,
      };

      destroy = mocks.destroy;

      constructor(config: {
        scene: Array<{
          triggerReady: () => void;
        }>;
      }) {
        mocks.createGame(config);

        if (mocks.constructorError) {
          throw new Error(
            "Renderer initialization failed"
          );
        }

        if (mocks.autoReady) {
          queueMicrotask(() => {
            config.scene[0]?.triggerReady();
          });
        }
      }
    },
  },
}));

describe("PhaserGameAdapter", () => {
  let sdk: GameSDK;

  let adapter: PhaserGameAdapter;

  let container: HTMLDivElement;

  let signalController: AbortController;

  let triggerReady: () => void;

  const resetGame = vi.fn();

  beforeEach(() => {
    localStorage.clear();

    mocks.autoReady = true;

    mocks.constructorError = false;

    container = document.createElement("div");

    document.body.appendChild(container);

    signalController = new AbortController();

    sdk = new GameSDK({
      gameId: "phaser-adapter-test",

      container,

      autoPauseOnBlur: false,
    });

    triggerReady = () => {};

    const scene = {
      bindSDK: (
        _sdk: GameSDK,
        _signal: AbortSignal,
        onReady: () => void
      ) => {
        triggerReady = onReady;
      },

      triggerReady: () => triggerReady(),

      resetGame,
    } as unknown as BaseGameScene;

    adapter = new PhaserGameAdapter({
      config: {
        width: 640,

        height: 360,
      },

      createScene: () => scene,
    });
  });

  afterEach(() => {
    sdk.destroy();

    adapter.destroy();

    container.remove();

    vi.restoreAllMocks();
  });

  it("initializes through the common SDK", async () => {
    await sdk.initialize(adapter);

    expect(sdk.state.current).toBe("ready");

    expect(mocks.createGame).toHaveBeenCalledOnce();
  });

  it("creates a dedicated engine mount", async () => {
    await sdk.initialize(adapter);

    expect(container.children.length).toBe(1);
  });

  it("resets the scene when starting", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    expect(resetGame).toHaveBeenCalledOnce();

    expect(sdk.state.current).toBe("running");
  });

  it("supports SDK pause and resume", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.pause();

    expect(sdk.state.current).toBe("paused");

    sdk.resume();

    expect(sdk.state.current).toBe("running");
  });

  it("resets the scene on restart", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.restart();

    expect(resetGame).toHaveBeenCalledTimes(2);
  });

  it("destroys the Phaser engine only once", async () => {
    await sdk.initialize(adapter);

    sdk.destroy();

    sdk.destroy();

    expect(mocks.destroy).toHaveBeenCalledOnce();

    expect(mocks.destroy).toHaveBeenCalledWith(
      true,
      false
    );
  });

  it("removes the engine mount on destroy", async () => {
    await sdk.initialize(adapter);

    sdk.destroy();

    expect(container.children.length).toBe(0);
  });

  it("rejects duplicate initialization", async () => {
    await adapter.initialize(
      container,
      sdk,
      signalController.signal
    );

    await expect(
      adapter.initialize(
        container,
        sdk,
        signalController.signal
      )
    ).rejects.toThrow();
  });

  it("does not create an engine with an aborted signal", async () => {
    signalController.abort();

    await adapter.initialize(
      container,
      sdk,
      signalController.signal
    );

    expect(mocks.createGame).not.toHaveBeenCalled();

    expect(container.children.length).toBe(0);
  });

  it("cancels pending initialization on SDK destroy", async () => {
    mocks.autoReady = false;

    const pending = sdk.initialize(adapter);

    sdk.destroy();

    await pending;

    expect(sdk.state.current).toBe("destroyed");

    expect(mocks.destroy).toHaveBeenCalledOnce();

    expect(container.children.length).toBe(0);
  });

  it("ignores a late scene-ready callback", async () => {
    mocks.autoReady = false;

    const ready = vi.fn();

    sdk.events.on("ready", ready);

    const pending = sdk.initialize(adapter);

    sdk.destroy();

    triggerReady();

    await pending;

    expect(ready).not.toHaveBeenCalled();

    expect(sdk.state.current).toBe("destroyed");
  });

  it("cleans up when engine creation fails", async () => {
    mocks.constructorError = true;

    await expect(
      sdk.initialize(adapter)
    ).rejects.toThrow(
      "Renderer initialization failed"
    );

    expect(sdk.state.current).toBe("error");

    expect(container.children.length).toBe(0);
  });
});