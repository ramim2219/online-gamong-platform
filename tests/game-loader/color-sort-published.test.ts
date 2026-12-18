import { describe, expect, it } from "vitest";

import { games } from "@/data/games";
import { getGameRegistryEntry } from "@/core/game-loader";

describe("Color Sort Puzzle publication", () => {
  const game = games.find(
    (item) => item.slug === "color-sort-puzzle",
  );

  it("is published in the public game catalogue", () => {
    expect(game?.status).toBe("published");
    expect(game?.type).toBe("2d");
    expect(game?.category).toBe("puzzle");
  });

  it("has a matching DOM runtime", () => {
    expect(game).toBeDefined();
    expect(
      getGameRegistryEntry("color-sort-puzzle")?.id,
    ).toBe(game?.id);
    expect(
      getGameRegistryEntry("color-sort-puzzle")?.engine,
    ).toBe("dom");
  });

  it("uses the supplied game thumbnail", () => {
    expect(game?.thumbnail).toBe(
      "/games/color-sort-puzzle/thumbnail.webp",
    );
  });
});
