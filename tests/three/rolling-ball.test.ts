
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
  type IGame,
} from "@/core/game-sdk";

import {
  disposeThreeScene,
} from "@/engines/three";

import {
  RollingBallScene,
  ROLLING_BALL_CONFIG as CONFIG,
} from "@/games/rolling-ball-3d";

describe("Rolling Ball 3D Scene", () => {
  let container: HTMLDivElement;

  let sdk: GameSDK;

  let scene: THREE.Scene;

  let camera: THREE.PerspectiveCamera;

  let gameScene: RollingBallScene;

  let player: THREE.Mesh;

  let coins: THREE.Mesh[];

  beforeEach(async () => {
    localStorage.clear();

    container =
      document.createElement("div");

    document.body.appendChild(container);

    sdk = new GameSDK({
      gameId: "rolling-ball-test",
      container,
      autoPauseOnBlur: false,
    });

    const mockGame: IGame = {
      initialize: vi.fn(),
      start: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      restart: vi.fn(),
      destroy: vi.fn(),
    };

    await sdk.initialize(mockGame);

    sdk.start();

    scene = new THREE.Scene();

    camera =
      new THREE.PerspectiveCamera();

    gameScene = new RollingBallScene();

    gameScene.create({
      scene,

      camera,

      renderer: {} as THREE.WebGLRenderer,

      sdk,
    });

    const meshes = scene.children.filter(
      (object): object is THREE.Mesh =>
        object instanceof THREE.Mesh
    );

    player = meshes.find(
      (mesh) =>
        mesh.geometry instanceof
        THREE.SphereGeometry
    )!;

    coins = meshes.filter(
      (mesh) =>
        mesh.geometry instanceof
        THREE.TorusGeometry
    );
  });

  afterEach(() => {
    gameScene?.destroy();

    if (scene) {
      disposeThreeScene(scene);
    }

    sdk?.destroy();

    container?.remove();

    vi.restoreAllMocks();
  });

  it("uses correct player radius", () => {
    expect(CONFIG.playerRadius).toBe(0.45);
  });

  it("creates the player at the center", () => {
    expect(player).toBeDefined();

    expect(player.position.x).toBe(0);

    expect(player.position.z).toBe(0);

    expect(player.position.y)
      .toBe(CONFIG.playerRadius);
  });

  it("creates the configured number of coins", () => {
    expect(coins.length)
      .toBe(CONFIG.coinCount);
  });

  it("moves the player to the right", () => {
    gameScene.update(0.05, {
      x: 1,
      y: 0,
    });

    expect(player.position.x)
      .toBeCloseTo(
        CONFIG.playerSpeed * 0.05
      );
  });

  it("preserves analog joystick strength", () => {
    gameScene.update(0.05, {
      x: 0.5,
      y: 0,
    });

    expect(player.position.x)
      .toBeCloseTo(
        CONFIG.playerSpeed * 0.05 * 0.5
      );
  });

  it("normalizes diagonal movement", () => {
    gameScene.update(0.05, {
      x: 1,
      y: 1,
    });

    const distance = Math.hypot(
      player.position.x,
      player.position.z
    );

    expect(distance).toBeCloseTo(
      CONFIG.playerSpeed * 0.05
    );
  });

  it("stops movement with neutral input", () => {
    gameScene.update(0.05, {
      x: 0,
      y: 0,
    });

    expect(player.position.x).toBe(0);

    expect(player.position.z).toBe(0);
  });

  it("clamps large movement delta", () => {
    gameScene.update(0.2, {
      x: 1,
      y: 0,
    });

    expect(player.position.x)
      .toBeCloseTo(
        CONFIG.playerSpeed * 0.05
      );
  });

  it("ignores invalid movement delta", () => {
    gameScene.update(NaN, {
      x: 1,
      y: 0,
    });

    expect(player.position.x).toBe(0);
  });

  it("collects coins and updates SDK score", () => {
    const coin = coins[0];

    player.position.x = coin.position.x;

    player.position.z = coin.position.z;

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    expect(coin.visible).toBe(false);

    expect(sdk.score.current)
      .toBe(CONFIG.coinScore);
  });

  it("does not collect the same coin twice", () => {
    const coin = coins[0];

    player.position.x = coin.position.x;

    player.position.z = coin.position.z;

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    expect(sdk.score.current)
      .toBe(CONFIG.coinScore);
  });

  it("ends the game outside the platform", () => {
    player.position.x =
      CONFIG.platformWidth;

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    expect(sdk.state.current)
      .toBe("game-over");
  });

  it("ends the game after collecting all coins", () => {
    for (const coin of coins) {
      player.position.x = coin.position.x;

      player.position.z = coin.position.z;

      gameScene.update(0.01, {
        x: 0,
        y: 0,
      });
    }

    expect(sdk.state.current)
      .toBe("game-over");

    expect(sdk.score.current).toBe(
      CONFIG.coinCount * CONFIG.coinScore
    );
  });

  it("uses SDK duration for timeout", () => {
    vi.spyOn(
      sdk,
      "duration",
      "get"
    ).mockReturnValue(
      CONFIG.duration * 1000
    );

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    expect(sdk.state.current)
      .toBe("game-over");
  });

  it("resets player and collected coins", () => {
    const coin = coins[0];

    player.position.x = coin.position.x;

    player.position.z = coin.position.z;

    gameScene.update(0.01, {
      x: 0,
      y: 0,
    });

    sdk.restart();

    gameScene.reset();

    expect(player.position.x).toBe(0);

    expect(player.position.z).toBe(0);

    expect(
      coins.every((coin) => coin.visible)
    ).toBe(true);

    expect(sdk.score.current).toBe(0);
  });

  it("updates the camera with player movement", () => {
    const initialX = camera.position.x;

    gameScene.update(0.05, {
      x: 1,
      y: 0,
    });

    expect(camera.position.x)
      .toBeGreaterThan(initialX);
  });
});
