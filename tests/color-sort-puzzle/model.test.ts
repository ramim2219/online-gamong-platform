import { describe, expect, it } from "vitest";

import {
  COLOR_IDS,
  TUBE_CAPACITY,
  applyTubeMove,
  countColors,
  createPuzzle,
  findHint,
  getLegalMoves,
  getPuzzleDifficulty,
  getTopGroupLength,
  isPuzzleSolved,
  isTubeComplete,
  type Tubes,
} from "@/games/color-sort-puzzle";

function seededRandom(seed: number): () => number {
  let value = seed >>> 0;

  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 0x100000000;
  };
}

describe("Color Sort Puzzle model", () => {
  it("follows the requested 30-level bottle progression", () => {
    for (let level = 1; level <= 12; level += 1) {
      expect(getPuzzleDifficulty(level).tubeCount).toBe(level + 1);
    }

    for (let level = 13; level <= 20; level += 1) {
      expect(getPuzzleDifficulty(level).tubeCount).toBe(12);
    }

    for (let level = 21; level <= 30; level += 1) {
      expect(getPuzzleDifficulty(level).tubeCount).toBe(16);
    }

    expect(getPuzzleDifficulty(31).tubeCount).toBe(16);
    expect(getPuzzleDifficulty(1).colorCount).toBe(1);
    expect(getPuzzleDifficulty(12).colorCount).toBe(11);
    expect(getPuzzleDifficulty(13).colorCount).toBe(10);
    expect(getPuzzleDifficulty(21).colorCount).toBe(14);
  });

  it("creates a balanced puzzle with four layers of each color", () => {
    for (const level of [1, 2, 3, 12, 13, 20, 21, 30]) {
      const tubes = createPuzzle(level, seededRandom(level));
      const counts = countColors(tubes);
      const expectedColors = getPuzzleDifficulty(level).colorCount;

      expect(tubes).toHaveLength(getPuzzleDifficulty(level).tubeCount);

      for (const color of COLOR_IDS.slice(0, expectedColors)) {
        expect(counts[color]).toBe(TUBE_CAPACITY);
      }

      for (const color of COLOR_IDS.slice(expectedColors)) {
        expect(counts[color]).toBe(0);
      }

      expect(tubes.some((tube) => tube.length === 0)).toBe(true);
      // The first two tutorial levels contain only one color, so the
      // monochrome-state solver predicate naturally treats them as sorted.
      if (expectedColors > 1) expect(isPuzzleSolved(tubes)).toBe(false);
    }
  });

  it("counts a continuous top color group", () => {
    expect(getTopGroupLength(["pink", "yellow", "yellow"])).toBe(2);
    expect(getTopGroupLength([])).toBe(0);
  });

  it("moves a complete top color group to an empty tube", () => {
    const tubes: Tubes = [
      ["pink", "yellow", "yellow"],
      [],
    ];

    const next = applyTubeMove(tubes, 0, 1);

    expect(next).toEqual([
      ["pink"],
      ["yellow", "yellow"],
    ]);
  });

  it("moves onto a matching top color when there is enough room", () => {
    const tubes: Tubes = [["pink", "aqua"], ["aqua"]];
    const next = applyTubeMove(tubes, 0, 1);

    expect(next).toEqual([
      ["pink"],
      ["aqua", "aqua"],
    ]);
  });

  it("rejects different-color, insufficient-space and same-tube moves", () => {
    expect(applyTubeMove([["pink"], ["yellow"]], 0, 1)).toBeNull();
    expect(
      applyTubeMove(
        [["pink", "pink"], ["pink", "pink", "pink"]],
        0,
        1,
      ),
    ).toBeNull();
    expect(applyTubeMove([["pink"], []], 0, 0)).toBeNull();
  });

  it("finds a legal hint", () => {
    const tubes: Tubes = [["pink", "yellow"], [], ["yellow"]];
    const hint = findHint(tubes);

    expect(hint).not.toBeNull();
    expect(getLegalMoves(tubes)).toContainEqual(hint);
  });

  it("recognizes completed tubes and a solved puzzle", () => {
    expect(isTubeComplete(["pink", "pink", "pink", "pink"])).toBe(true);
    expect(isTubeComplete(["pink", "pink"])).toBe(false);

    // Full monochrome tubes plus empty spare tubes are solved.
    expect(
      isPuzzleSolved([
        ["pink", "pink", "pink", "pink"],
        ["yellow", "yellow", "yellow", "yellow"],
        [],
      ]),
    ).toBe(true);

    // A partially filled tube must never trigger the next level,
    // even when all visible liquid in that tube has the same color.
    expect(
      isPuzzleSolved([
        ["pink", "pink", "pink"],
        ["yellow", "yellow", "yellow", "yellow"],
        [],
      ]),
    ).toBe(false);

    expect(
      isPuzzleSolved([
        ["pink", "pink"],
        ["pink", "pink"],
        [],
      ]),
    ).toBe(false);
  });
});
