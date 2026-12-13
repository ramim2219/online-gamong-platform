
import {
  ThreeGameAdapter,
} from "@/engines/three";

import {
  RollingBallScene,
} from "./RollingBallScene";

export function createRollingBallGame() {
  return new ThreeGameAdapter({
    createScene: () => new RollingBallScene(),

    config: {
      width: 800,
      height: 600,
      antialias: true,
      maxPixelRatio: 2,
    },
  });
}

export {
  RollingBallScene,
} from "./RollingBallScene";

export {
  ROLLING_BALL_CONFIG,
} from "./rolling-ball.constants";
