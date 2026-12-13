export const DEMO_CONFIG = {
  gameId: "phaser-demo",

  sceneKey: "CoinCollectorScene",

  width: 640,

  height: 360,

  duration: 30,

  playerSpeed: 220,

  playerRadius: 18,

  coinRadius: 12,

  coinScore: 10,

  colors: {
    background: 0x0b0f19,

    grid: 0x1e293b,

    player: 0x22c55e,

    playerBorder: 0x86efac,

    coin: 0xfbbf24,

    coinBorder: 0xfde68a,
  },
} as const;