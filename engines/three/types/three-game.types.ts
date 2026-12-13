
import type * as THREE from "three";

import type {
  GameSDK,
} from "@/core/game-sdk";

export interface ThreeGameInput {
  x: number;
  y: number;
}

export interface ThreeGameContext {
  scene: THREE.Scene;

  camera: THREE.PerspectiveCamera;

  renderer: THREE.WebGLRenderer;

  sdk: GameSDK;
}

export interface ThreeGameScene {
  create(context: ThreeGameContext): void;

  update(
    delta: number,
    input: ThreeGameInput
  ): void;

  resize(
    width: number,
    height: number
  ): void;

  reset(): void;

  destroy(): void;
}

export interface ThreeGameConfig {
  width: number;

  height: number;

  antialias?: boolean;

  maxPixelRatio?: number;
}

export interface ThreeGameAdapterOptions {
  createScene: () => ThreeGameScene;

  config?: Partial<ThreeGameConfig>;
}
