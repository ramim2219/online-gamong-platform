
export const siteConfig = {
  name: "Gaming Platform",

  description:
    "Play free online 2D and 3D games directly in your browser.",

  version: "1.0.0",

  locale: "en",

  features: {
    enable2DGames: true,
    enable3DGames: true,
    enableFavorites: true,
    enableRecentlyPlayed: true,
    enableLocalHighScore: true,
    enableMultiplayer: false,
    enableAuthentication: false,
    enableGlobalLeaderboard: false,
    enableAdvertisements: false,
    copyrightYear: 2026,
  },
} as const;
