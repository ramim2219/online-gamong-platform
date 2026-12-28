import { ThreeGameAdapter } from "@/engines/three";
import { BusDrivingScene } from "./BusDrivingScene";

export function createBusDrivingGame() {
  return new ThreeGameAdapter({
    createScene: () => new BusDrivingScene(),
    config: { width: 1280, height: 720, antialias: true, maxPixelRatio: 1.75 },
  });
}

export { BusDrivingScene } from "./BusDrivingScene";
