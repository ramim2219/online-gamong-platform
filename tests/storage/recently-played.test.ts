import {
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import {
  MAX_RECENTLY_PLAYED,
  clearRecentlyPlayed,
  getRecentlyPlayed,
  recordRecentlyPlayed,
  removeRecentlyPlayed,
} from "@/core/storage";

describe("Recently Played storage", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("starts with an empty history", () => {
    expect(getRecentlyPlayed()).toEqual([]);
  });

  it("records a game with its timestamp and play count", () => {
    const result = recordRecentlyPlayed(
      "game-004",
      "rolling-ball-3d",
      123
    );

    expect(result).toEqual([
      {
        gameId: "game-004",
        slug: "rolling-ball-3d",
        playedAt: 123,
        playCount: 1,
      },
    ]);

    expect(getRecentlyPlayed()).toEqual(result);
  });

  it("moves a replayed game to the top without duplicating it", () => {
    recordRecentlyPlayed("game-004", "rolling-ball-3d", 100);
    recordRecentlyPlayed("game-003", "block-puzzle", 200);
    const result = recordRecentlyPlayed(
      "game-004",
      "rolling-ball-3d",
      300
    );

    expect(result).toHaveLength(2);
    expect(result[0].slug).toBe("rolling-ball-3d");
    expect(result[0].playedAt).toBe(300);
    expect(result[0].playCount).toBe(2);
  });

  it("keeps the newest game first", () => {
    recordRecentlyPlayed("game-004", "rolling-ball-3d", 100);
    recordRecentlyPlayed("game-003", "block-puzzle", 200);

    expect(getRecentlyPlayed()[0].slug).toBe("block-puzzle");
  });

  it("limits history to the configured maximum", () => {
    for (let index = 0; index < MAX_RECENTLY_PLAYED + 5; index += 1) {
      recordRecentlyPlayed(
        `game-${index}`,
        `game-${index}`,
        index + 1
      );
    }

    expect(getRecentlyPlayed()).toHaveLength(
      MAX_RECENTLY_PLAYED
    );
    expect(getRecentlyPlayed()[0].slug).toBe(
      `game-${MAX_RECENTLY_PLAYED + 4}`
    );
  });

  it("ignores invalid input", () => {
    recordRecentlyPlayed("", "valid-slug");
    recordRecentlyPlayed("valid-id", "");
    recordRecentlyPlayed("valid-id", "valid-slug", Number.NaN);

    expect(getRecentlyPlayed()).toEqual([]);
  });

  it("removes one game", () => {
    recordRecentlyPlayed("game-004", "rolling-ball-3d");
    recordRecentlyPlayed("game-003", "block-puzzle");

    expect(
      removeRecentlyPlayed("rolling-ball-3d").map(
        (record) => record.slug
      )
    ).toEqual(["block-puzzle"]);
  });

  it("clears all history", () => {
    recordRecentlyPlayed("game-004", "rolling-ball-3d");
    clearRecentlyPlayed();

    expect(getRecentlyPlayed()).toEqual([]);
  });

  it("ignores malformed stored records", () => {
    localStorage.setItem(
      "gaming-platform:v1:recently-played",
      JSON.stringify([
        { slug: "bad-record" },
        {
          gameId: "game-004",
          slug: "rolling-ball-3d",
          playedAt: 10,
          playCount: 1,
        },
      ])
    );

    expect(getRecentlyPlayed()).toHaveLength(1);
    expect(getRecentlyPlayed()[0].slug).toBe(
      "rolling-ball-3d"
    );
  });
});
