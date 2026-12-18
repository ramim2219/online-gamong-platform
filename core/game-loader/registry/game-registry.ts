
import type {
  GameRegistryEntry,
} from "../types/game-loader.types";

const registry: readonly GameRegistryEntry[] = [
  {
    id: "game-001",
    slug: "snake",
    engine: "canvas",
    config: {
      aspectRatio: 1,
      inputMode: "swipe",
      autoFullscreenOnMobile: true,
      autoPauseOnBlur: true,
    },
    load: async () =>
      (await import("@/games/snake")).createSnakeGame,
  },
  {
    id: "game-007",
    slug: "color-sort-puzzle",
    engine: "dom",
    config: {
      aspectRatio: 3 / 4,
      inputMode: "pointer",
      autoFullscreenOnMobile: true,
      autoPauseOnBlur: true,
    },
    load: async () =>
      (await import("@/games/color-sort-puzzle")).createColorSortPuzzleGame,
  },
  {
    id: "game-008",
    slug: "parking-jam-3d",
    engine: "dom",
    config: {
      aspectRatio: 4 / 3,
      inputMode: "drag",
      autoFullscreenOnMobile: true,
      autoPauseOnBlur: true,
    },
    load: async () =>
      (await import("@/games/parking-jam-3d")).createParkingJam3DGame,
  },
  {
    id: "game-004",

    slug: "rolling-ball-3d",

    engine: "threejs",

    config: {
      durationSeconds: 90,

      aspectRatio: 4 / 3,

      inputMode: "joystick",

      autoFullscreenOnMobile: true,

      autoPauseOnBlur: true,
    },

    load: async () => {
      const gameModule = await import(
        "@/games/rolling-ball-3d"
      );

      return gameModule.createRollingBallGame;
    },
  },
];

export function getRegisteredGames():
  readonly GameRegistryEntry[] {
  return [...registry];
}

export function getGameRegistryEntry(
  identifier: string
): GameRegistryEntry | undefined {
  return registry.find(
    (entry) =>
      entry.id === identifier ||
      entry.slug === identifier
  );
}

export function isGameRegistered(
  identifier: string
): boolean {
  return Boolean(
    getGameRegistryEntry(identifier)
  );
}
