export const ROLLING_BALL_CONFIG = {
  duration: 90,

  playerSpeed: 7,

  playerRadius: 0.45,

  platformWidth: 18,

  platformDepth: 18,

  coinRadius: 0.3,

  coinScore: 10,

  cameraHeight: 9,

  cameraDistance: 8,

  coinCount: 8,

  colors: {
    background: 0x111827,
    platform: 0x334155,
    platformBorder: 0x64748b,
    player: 0x8b5cf6,
    coin: 0xfbbf24,
    ambient: 0xffffff,
  },
} as const;