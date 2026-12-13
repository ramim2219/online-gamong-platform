
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import * as THREE from "three";

import {
  GameSDK,
} from "@/core/game-sdk";

import {
  ThreeGameAdapter,
  type ThreeGameScene,
} from "@/engines/three";

vi.mock("three", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("three")>();

  class MockRenderer {
    domElement =
      document.createElement("canvas");

    setPixelRatio = vi.fn();

    setSize = vi.fn();

    setClearColor = vi.fn();

    render = vi.fn();

    dispose = vi.fn();

    forceContextLoss = vi.fn();

    setAnimationLoop = vi.fn();

    outputColorSpace = "";
  }

  return {
    ...actual,

    WebGLRenderer: MockRenderer,
  };
});

describe("ThreeGameAdapter SDK Integration", () => {
  let container: HTMLDivElement;

  let sdk: GameSDK;

  let adapter: ThreeGameAdapter;

  let scene: ThreeGameScene;

  beforeEach(() => {
    localStorage.clear();

    container =
      document.createElement("div");

    document.body.appendChild(container);

    scene = {
      create: vi.fn(),

      update: vi.fn(),

      resize: vi.fn(),

      reset: vi.fn(),

      destroy: vi.fn(),
    };

    adapter = new ThreeGameAdapter({
      createScene: () => scene,
    });

    sdk = new GameSDK({
      gameId: "three-adapter-test",
      container,
      autoPauseOnBlur: false,
    });
  });

  afterEach(() => {
    sdk.destroy();

    container.remove();

    vi.restoreAllMocks();
  });

  it("initializes with Common Game SDK", async () => {
    await sdk.initialize(adapter);

    expect(sdk.state.current).toBe("ready");

    expect(scene.create)
      .toHaveBeenCalledOnce();
  });

  it("creates a WebGL canvas", async () => {
    await sdk.initialize(adapter);

    expect(
      container.querySelector("canvas")
    ).not.toBeNull();
  });

  it("does not start automatically", async () => {
    await sdk.initialize(adapter);

    expect(sdk.state.current).toBe("ready");

    expect(scene.reset)
      .not.toHaveBeenCalled();

    expect(scene.update)
      .not.toHaveBeenCalled();
  });

  it("passes the SDK to the game scene", async () => {
    await sdk.initialize(adapter);

    expect(scene.create)
      .toHaveBeenCalledWith(
        expect.objectContaining({
          sdk,

          scene: expect.any(THREE.Scene),

          camera: expect.any(
            THREE.PerspectiveCamera
          ),
        })
      );
  });

  it("starts the game through SDK", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    expect(sdk.state.current).toBe("running");

    expect(scene.reset)
      .toHaveBeenCalledOnce();
  });

  it("pauses the game through SDK", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.pause();

    expect(sdk.state.current).toBe("paused");
  });

  it("resumes the game through SDK", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.pause();

    sdk.resume();

    expect(sdk.state.current).toBe("running");

    expect(scene.reset)
      .toHaveBeenCalledOnce();
  });

  it("restarts the scene and resets score", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.score.add(30);

    sdk.restart();

    expect(sdk.state.current).toBe("running");

    expect(sdk.score.current).toBe(0);

    expect(scene.reset)
      .toHaveBeenCalledTimes(2);
  });

  it("handles game over", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.score.add(20);

    const result = sdk.gameOver();

    expect(sdk.state.current)
      .toBe("game-over");

    expect(result?.score).toBe(20);
  });

  it("persists high score", async () => {
    await sdk.initialize(adapter);

    sdk.start();

    sdk.score.add(50);

    sdk.gameOver();

    sdk.destroy();

    const nextSDK = new GameSDK({
      gameId: "three-adapter-test",
      container,
    });

    try {
      expect(nextSDK.score.highScore)
        .toBe(50);
    } finally {
      nextSDK.destroy();
    }
  });

  it("resizes the game scene", async () => {
    await sdk.initialize(adapter);

    adapter.resize();

    expect(scene.resize)
      .toHaveBeenCalled();
  });

  it("removes canvas on destruction", async () => {
    await sdk.initialize(adapter);

    sdk.destroy();

    expect(
      container.querySelector("canvas")
    ).toBeNull();

    expect(scene.destroy)
      .toHaveBeenCalledOnce();
  });

  it("prevents duplicate destruction", async () => {
    await sdk.initialize(adapter);

    sdk.destroy();

    adapter.destroy();

    expect(scene.destroy)
      .toHaveBeenCalledOnce();
  });

  it("handles an aborted initialization", () => {
    const controller =
      new AbortController();

    controller.abort();

    adapter.initialize(
      container,
      sdk,
      controller.signal
    );

    expect(
      container.querySelector("canvas")
    ).toBeNull();

    expect(scene.create)
      .not.toHaveBeenCalled();
  });
  it("destroys the canvas and enters terminal error when a frame fails", async () => {
    let frame: FrameRequestCallback | undefined;
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
      frame = callback;
      return 1;
    });
    await sdk.initialize(adapter);
    vi.mocked(scene.update).mockImplementation(() => { throw new Error("frame failed"); });
    sdk.start();
    expect(frame).toBeDefined();
    frame?.(performance.now());
    expect(sdk.state.current).toBe("error");
    expect(container.querySelector("canvas")).toBeNull();
    expect(scene.destroy).toHaveBeenCalledOnce();
  });
});
