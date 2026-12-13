
import * as THREE from "three";

import type {
  GameSDK,
  IGame,
} from "@/core/game-sdk";

import type {
  ThreeGameAdapterOptions,
  ThreeGameConfig,
  ThreeGameInput,
  ThreeGameScene,
} from "../types/three-game.types";

import {
  disposeThreeScene,
} from "../utils/three-dispose";

import {
  ANALOG_INPUT_EVENT,
} from "@/types/game-input";

const DEFAULT_CONFIG: ThreeGameConfig = {
  width: 800,
  height: 600,
  antialias: true,
  maxPixelRatio: 2,
};

export class ThreeGameAdapter implements IGame {
  private renderer: THREE.WebGLRenderer | null = null;

  private scene: THREE.Scene | null = null;

  private camera: THREE.PerspectiveCamera | null = null;

  private gameScene: ThreeGameScene | null = null;

  private sdk: GameSDK | null = null;

  private container: HTMLElement | null = null;

  private observer: ResizeObserver | null = null;

  private readonly timer = new THREE.Timer();

  private readonly config: ThreeGameConfig;

  private animationId = 0;

  private running = false;

  private initialized = false;

  private destroyed = false;

  private analogInput: ThreeGameInput = {
    x: 0,
    y: 0,
  };

  constructor(
    private readonly options: ThreeGameAdapterOptions
  ) {
    this.config = {
      ...DEFAULT_CONFIG,
      ...options.config,
    };
  }

  public initialize(
    container: HTMLElement,
    sdk: GameSDK,
    signal: AbortSignal
  ): void {
    if (this.destroyed || this.initialized) {
      throw new Error(
        "Three.js adapter cannot be initialized."
      );
    }

    if (signal.aborted) {
      this.destroy();
      return;
    }

    this.initialized = true;

    this.container = container;

    this.sdk = sdk;

    try {
      const width = Math.max(
        1,
        container.clientWidth || this.config.width
      );

      const height = Math.max(
        1,
        container.clientHeight || this.config.height
      );

      this.renderer = new THREE.WebGLRenderer({
        antialias: this.config.antialias ?? true,
        alpha: false,
        powerPreference: "high-performance",
      });

      this.renderer.setPixelRatio(
        Math.min(
          window.devicePixelRatio || 1,
          this.config.maxPixelRatio ?? 2
        )
      );

      this.renderer.setSize(width, height, false);

      this.renderer.outputColorSpace =
        THREE.SRGBColorSpace;

      this.renderer.setClearColor(0x111827);

      const canvas = this.renderer.domElement;

      Object.assign(canvas.style, {
        display: "block",
        width: "100%",
        height: "100%",
        touchAction: "none",
      });

      container.appendChild(canvas);

      this.scene = new THREE.Scene();

      this.scene.background =
        new THREE.Color(0x111827);

      this.camera = new THREE.PerspectiveCamera(
        60,
        width / height,
        0.1,
        1000
      );

      this.gameScene = this.options.createScene();

      this.gameScene.create({
        scene: this.scene,
        camera: this.camera,
        renderer: this.renderer,
        sdk,
      });

      canvas.addEventListener(
        ANALOG_INPUT_EVENT,
        this.handleAnalogInput
      );

      window.addEventListener(
        "blur",
        this.clearInput
      );

      document.addEventListener(
        "visibilitychange",
        this.handleVisibilityChange
      );

      this.timer.connect(document);

      this.timer.reset();

      if (typeof ResizeObserver !== "undefined") {
        this.observer = new ResizeObserver(() => {
          try {
            this.resize();
          } catch (error) {
            this.sdk?.reportError(error);
          }
        });

        this.observer.observe(container);
      }

      if (signal.aborted) {
        this.destroy();
        return;
      }

      this.resize();

    } catch (error) {
      this.destroy();

      throw error;
    }
  }

  private handleAnalogInput = (
    event: Event
  ): void => {
    const input = (
      event as CustomEvent<ThreeGameInput>
    ).detail;

    if (!input) {
      this.clearInput();
      return;
    }

    this.setInput(input);
  };

  public setInput(input: ThreeGameInput): void {
    if (
      this.destroyed ||
      !this.sdk?.state.is("running")
    ) {
      this.clearInput();
      return;
    }

    const x = Number.isFinite(input.x)
      ? THREE.MathUtils.clamp(input.x, -1, 1)
      : 0;

    const y = Number.isFinite(input.y)
      ? THREE.MathUtils.clamp(input.y, -1, 1)
      : 0;

    const length = Math.hypot(x, y);

    this.analogInput = length > 1
      ? {
          x: x / length,
          y: y / length,
        }
      : { x, y };
  }

  private clearInput = (): void => {
    this.analogInput = {
      x: 0,
      y: 0,
    };
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearInput();
    }
  };

  private getMovementInput(): ThreeGameInput {
    if (!this.sdk) {
      return { x: 0, y: 0 };
    }

    const input = this.sdk.input;

    let x =
      Number(input.isPressed("right")) -
      Number(input.isPressed("left"));

    let y =
      Number(input.isPressed("down")) -
      Number(input.isPressed("up"));

    // Keyboard takes priority over joystick.
    if (x === 0 && y === 0) {
      return this.analogInput;
    }

    const length = Math.hypot(x, y);

    if (length > 1) {
      x /= length;
      y /= length;
    }

    return { x, y };
  }

  public start(): void {
    if (
      this.destroyed ||
      !this.gameScene ||
      !this.sdk?.state.is("running")
    ) {
      return;
    }

    this.stopLoop();

    this.clearInput();

    this.gameScene.reset();

    this.startLoop();
  }

  private startLoop(): void {
    if (
      this.destroyed ||
      this.running ||
      !this.renderer ||
      !this.sdk?.state.is("running")
    ) {
      return;
    }

    this.running = true;

    this.timer.reset();

    this.animationId =
      requestAnimationFrame(this.animate);
  }

  private animate = (): void => {
    this.animationId = 0;

    if (
      this.destroyed ||
      !this.running ||
      !this.sdk?.state.is("running") ||
      !this.gameScene
    ) {
      this.running = false;
      return;
    }

    try {
      this.timer.update();

      const delta = Math.min(
        this.timer.getDelta(),
        0.05
      );

      this.gameScene.update(
        delta,
        this.getMovementInput()
      );

      if (this.destroyed) return;

      this.render();

      if (
        this.running &&
        this.sdk?.state.is("running")
      ) {
        this.animationId =
          requestAnimationFrame(this.animate);
      }

    } catch (cause) {
      const error =
        cause instanceof Error
          ? cause
          : new Error(String(cause));

      this.stopLoop();

      this.sdk?.reportError(error);
    }
  };

  private render(): void {
    if (
      this.destroyed ||
      !this.renderer ||
      !this.scene ||
      !this.camera
    ) {
      return;
    }

    this.renderer.render(
      this.scene,
      this.camera
    );
  }

  private stopLoop(): void {
    this.running = false;

    cancelAnimationFrame(this.animationId);

    this.animationId = 0;

    this.clearInput();
  }

  public pause(): void {
    this.stopLoop();
  }

  public resume(): void {
    this.clearInput();

    this.startLoop();
  }

  public restart(): void {
    this.start();
  }

  public resize(): void {
    if (
      this.destroyed ||
      !this.container ||
      !this.renderer ||
      !this.camera
    ) {
      return;
    }

    const width = Math.max(
      1,
      this.container.clientWidth ||
        this.config.width
    );

    const height = Math.max(
      1,
      this.container.clientHeight ||
        this.config.height
    );

    this.renderer.setSize(
      width,
      height,
      false
    );

    this.camera.aspect = width / height;

    this.camera.updateProjectionMatrix();

    this.gameScene?.resize(width, height);

    this.render();
  }

  public destroy(): void {
    if (this.destroyed) return;

    this.destroyed = true;

    this.stopLoop();

    this.observer?.disconnect();

    this.observer = null;

    this.timer.dispose();

    window.removeEventListener(
      "blur",
      this.clearInput
    );

    document.removeEventListener(
      "visibilitychange",
      this.handleVisibilityChange
    );

    const renderer = this.renderer;

    renderer?.domElement.removeEventListener(
      ANALOG_INPUT_EVENT,
      this.handleAnalogInput
    );

    try {
      this.gameScene?.destroy();
    } finally {
      try {
        if (this.scene) {
          disposeThreeScene(this.scene);
        }
      } finally {
        try {
          if (renderer) {
            renderer.setAnimationLoop(null);

            renderer.dispose();

            renderer.forceContextLoss();
          }
        } finally {
          renderer?.domElement.remove();

          this.renderer = null;
          this.scene = null;
          this.camera = null;
          this.gameScene = null;
          this.container = null;
          this.sdk = null;
        }
      }
    }
  }
}
