import {
  PhaserGameAdapter,
} from "@/engines/phaser";

import {
  DemoScene,
} from "./scenes/DemoScene";

import {
  DEMO_CONFIG,
} from "./demo.constants";

export function createPhaserDemoGame() {
  return new PhaserGameAdapter({
    config: {
      width: DEMO_CONFIG.width,

      height: DEMO_CONFIG.height,

      backgroundColor: "#0b0f19",
    },

    createScene: () => new DemoScene(),
  });
}