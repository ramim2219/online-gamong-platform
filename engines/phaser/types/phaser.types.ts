import type { BaseGameScene } from "../scenes/BaseGameScene";

export interface PhaserEngineConfig {
  width: number;
  height: number;
  backgroundColor?: string;
  pixelArt?: boolean;
}

export interface PhaserAdapterOptions {
  config: PhaserEngineConfig;
  createScene: () => BaseGameScene;
  initializationTimeout?: number;
}