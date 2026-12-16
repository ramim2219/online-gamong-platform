import { describe, it, expect } from "vitest";
import { emptyBoard, landing, groupAt, merge, gravity, resolve, findMatch, nextValue } from "@/games/number-tiles/model";
const b = BigInt;

describe("Number Tiles v4", () => {
  it("starts with 30 empty cells and lands at the top first", () => {
    expect(emptyBoard()).toHaveLength(30);
    expect(landing(emptyBoard(), 2)).toBe(2);
  });

  it.each([[2,2,4],[2,3,8],[2,4,16],[2,5,32],[4,3,16],[8,4,64]])(
    "uses V × 2^(N - 1): %i-value group of %i tiles becomes %i",
    (value, count, result) => {
      const board = emptyBoard();
      for (let i = 0; i < count; i++) board[i] = b(value);
      expect(merge(board, groupAt(board, 0)).value).toBe(b(result));
    }
  );

  it("excludes diagonal and row-wrap neighbours", () => {
    const board = emptyBoard();
    board[0] = board[6] = board[4] = b(2);
    expect(groupAt(board, 0)).toEqual([0]);
  });

  it("compacts upward after a merge", () => {
    const board = emptyBoard();
    board[0] = b(4);
    board[15] = b(8);
    expect(gravity(board, 15).anchor).toBe(5);
  });

  it("resolves a continuous chain with upward compaction", () => {
    const board = emptyBoard();
    board[0] = b(2);
    board[1] = b(2);
    board[6] = b(4);
    expect([...resolve(board, 0)].map(s => s.value)).toEqual([b(4), b(8)]);
  });

  it("rejects a full column", () => {
    const board = emptyBoard();
    for (let i = 0; i < 30; i += 5) board[i] = b(2);
    expect(landing(board, 0)).toBe(-1);
  });

  it("preserves arbitrary precision", () => {
    const board = emptyBoard();
    board[0] = board[1] = b(2) ** b(100);
    expect(merge(board, [0, 1]).value).toBe(b(2) ** b(101));
  });

  it("scans top-left first when the anchor has no match", () => {
    const board = emptyBoard();
    board[0] = board[1] = b(2);
    board[29] = b(8);
    expect(findMatch(board, 29)).toEqual([0, 1]);
  });

  it("generates random next values up to the highest unlocked tile", () => {
    for (let i = 0; i < 20; i++) {
      const v = nextValue(b(131072), () => i / 20);
      expect(v >= b(2) && v <= b(131072)).toBe(true);
    }
  });
});
