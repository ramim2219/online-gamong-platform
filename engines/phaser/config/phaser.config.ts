import Phaser from "phaser";

import type {
  PhaserEngineConfig,
} from "../types/phaser.types";

import type {
  BaseGameScene,
} from "../scenes/BaseGameScene";

export function createPhaserConfig(
  container: HTMLElement,
  scene: BaseGameScene,
  config: PhaserEngineConfig
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,

    parent: container,

    width: config.width,

    height: config.height,

    backgroundColor:
      config.backgroundColor ?? "#0b0f19",

    pixelArt: config.pixelArt ?? false,

    antialias: !(config.pixelArt ?? false),

    transparent: false,

    scene: [scene],

    scale: {
      mode: Phaser.Scale.FIT,

      autoCenter: Phaser.Scale.CENTER_BOTH,

      autoRound: true,
    },

    fps: {
      target: 60,
    },

    input: {
      keyboard: false,

      mouse: true,

      touch: true,
    },

    audio: {
      noAudio: true,
    },

    banner: false,
  };
}