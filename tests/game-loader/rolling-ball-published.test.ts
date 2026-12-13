import {
  describe,
  expect,
  it,
} from "vitest";

import { games } from "@/data/games";
import { getGameRegistryEntry } from "@/core/game-loader";

describe("Rolling Ball 3D publication", () => {
  const game = games.find(
    (item) => item.slug === "rolling-ball-3d"
  );

  it("is published in the public game catalogue", () => {
    expect(game?.status).toBe("published");
  });

  it("has a matching registered runtime", () => {
    expect(game).toBeDefined();
    expect(
      getGameRegistryEntry("rolling-ball-3d")?.id
    ).toBe(game?.id);
  });

  it("uses the registered Three.js engine", () => {
    expect(
      getGameRegistryEntry("rolling-ball-3d")?.engine
    ).toBe("threejs");
  });
});
