
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export const LAYOUT_CONFIG = {
  maxContentWidth: 1600,

  desktopSidebarWidth: 256,

  mobileDrawerWidth: 320,

  headerHeight: 64,

  minTouchTarget: 44,

  preferredTouchTarget: 48,
} as const;

export const DEVICE_TEST_WIDTHS = [
  320,
  360,
  375,
  390,
  414,
  430,
  640,
  768,
  820,
  1024,
  1280,
  1366,
  1440,
  1536,
  1920,
] as const;

export const GAME_VIEWPORT_CONFIG = {
  defaultAspectRatio: 16 / 9,

  landscapeAspectRatio: 16 / 9,

  portraitAspectRatio: 9 / 16,

  compactAspectRatio: 4 / 3,

  minRecommendedWidth: 280,
} as const;
