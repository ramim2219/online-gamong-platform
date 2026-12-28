export const TUBE_CAPACITY = 4;

export const COLOR_IDS = [
  "pink",
  "yellow",
  "aqua",
  "purple",
  "blue",
  "green",
  "orange",
  "red",
  "coral",
  "mint",
  "indigo",
  "lime",
  "magenta",
  "sky",
] as const;

export type ColorId = (typeof COLOR_IDS)[number];
export type Tube = ColorId[];
export type Tubes = Tube[];

export interface TubeMove {
  from: number;
  to: number;
  color: ColorId;
  count: number;
}

export interface PuzzleDifficulty {
  colorCount: number;
  tubeCount: number;
  scrambleMoves: number;
}

export function getPuzzleDifficulty(level: number): PuzzleDifficulty {
  const safeLevel = Math.max(1, Math.min(30, Math.floor(level)));
  let colorCount: number;
  let tubeCount: number;

  if (safeLevel <= 12) {
    // Levels 1–12 add exactly one bottle per level.
    // Keep at least one color; later levels in this stage have two empty bottles.
    tubeCount = safeLevel + 1;
    colorCount = Math.max(1, tubeCount - 2);
    if (safeLevel === 1) colorCount = 1;
  } else if (safeLevel <= 20) {
    // Stage 2: fixed 12 bottles, harder scrambles.
    tubeCount = 12;
    colorCount = 10;
  } else {
    // Stage 3: fixed 16 bottles, maximum color variety.
    tubeCount = 16;
    colorCount = 14;
  }

  const stageExtra = safeLevel <= 12 ? 0 : safeLevel <= 20 ? 24 : 48;

  return {
    colorCount,
    tubeCount,
    scrambleMoves: Math.min(260, 22 + colorCount * 7 + safeLevel * 3 + stageExtra),
  };
}

export function cloneTubes(tubes: Tubes): Tubes {
  return tubes.map((tube) => [...tube]);
}

export function getTopGroupLength(tube: Tube): number {
  if (tube.length === 0) return 0;

  const color = tube[tube.length - 1];
  let count = 0;

  for (let index = tube.length - 1; index >= 0; index -= 1) {
    if (tube[index] !== color) break;
    count += 1;
  }

  return count;
}

export function getLegalMoves(tubes: Tubes): TubeMove[] {
  const moves: TubeMove[] = [];

  for (let from = 0; from < tubes.length; from += 1) {
    const source = tubes[from];
    if (!source || source.length === 0) continue;

    const color = source[source.length - 1];
    const count = getTopGroupLength(source);

    for (let to = 0; to < tubes.length; to += 1) {
      if (from === to) continue;

      const destination = tubes[to];
      if (!destination) continue;

      const freeSpace = TUBE_CAPACITY - destination.length;
      if (freeSpace < count) continue;

      const destinationTop = destination[destination.length - 1];
      if (destination.length > 0 && destinationTop !== color) continue;

      moves.push({ from, to, color, count });
    }
  }

  return moves;
}

export function applyTubeMove(
  tubes: Tubes,
  from: number,
  to: number,
): Tubes | null {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= tubes.length ||
    to >= tubes.length ||
    from === to
  ) {
    return null;
  }

  const source = tubes[from];
  const destination = tubes[to];

  if (!source || !destination || source.length === 0) return null;

  const color = source[source.length - 1];
  const count = getTopGroupLength(source);
  const freeSpace = TUBE_CAPACITY - destination.length;
  const destinationTop = destination[destination.length - 1];

  if (freeSpace < count) return null;
  if (destination.length > 0 && destinationTop !== color) return null;

  const next = cloneTubes(tubes);
  const nextSource = next[from];
  const nextDestination = next[to];

  for (let index = 0; index < count; index += 1) {
    nextSource.pop();
    nextDestination.push(color);
  }

  return next;
}

export function isTubeComplete(tube: Tube): boolean {
  return (
    tube.length === TUBE_CAPACITY &&
    tube.every((color) => color === tube[0])
  );
}

export function isPuzzleSolved(tubes: Tubes): boolean {
  // A puzzle is solved only when every non-empty tube is completely filled
  // with one color. A partially filled monochrome tube is still in progress.
  // Empty spare tubes are allowed, as in a standard color-sort puzzle.
  return (
    tubes.length > 0 &&
    tubes.every((tube) => tube.length === 0 || isTubeComplete(tube))
  );
}

export function countColors(tubes: Tubes): Record<ColorId, number> {
  const counts = Object.fromEntries(
    COLOR_IDS.map((color) => [color, 0]),
  ) as Record<ColorId, number>;

  for (const tube of tubes) {
    for (const color of tube) counts[color] += 1;
  }

  return counts;
}

export function createPuzzle(
  level: number,
  random: () => number = Math.random,
): Tubes {
  const difficulty = getPuzzleDifficulty(level);
  const colors = COLOR_IDS.slice(0, difficulty.colorCount);

  const emptyTubeCount = difficulty.tubeCount - difficulty.colorCount;
  const tubes: Tubes = [
    ...colors.map((color) => Array.from({ length: TUBE_CAPACITY }, () => color)),
    ...Array.from({ length: emptyTubeCount }, () => [] as Tube),
  ];

  let previousMove: { from: number; to: number; color: ColorId } | null = null;
  let performedMoves = 0;

  for (
    let step = 0;
    step < difficulty.scrambleMoves;
    step += 1
  ) {
    const candidates: Array<{
      from: number;
      to: number;
      color: ColorId;
      maxCount: number;
    }> = [];

    const emptyTubeCount = tubes.filter((tube) => tube.length === 0).length;

    for (let from = 0; from < tubes.length; from += 1) {
      const source = tubes[from];
      if (source.length === 0) continue;

      const color = source[source.length - 1];
      const groupLength = getTopGroupLength(source);
      const sourceHasLowerDifferentColor =
        source.length > groupLength;

      // A reverse-scramble step must leave the source tube either
      // with the same color on top or completely empty. That guarantees
      // the generated move can be reversed by a legal player move.
      const maxCount = sourceHasLowerDifferentColor
        ? groupLength - 1
        : groupLength;

      if (maxCount < 1) continue;

      for (let to = 0; to < tubes.length; to += 1) {
        if (from === to) continue;

        const destination = tubes[to];
        if (destination.length >= TUBE_CAPACITY) continue;
        if (destination.length === 0 && emptyTubeCount <= 1) continue;

        const destinationTop = destination[destination.length - 1];
        if (destination.length > 0 && destinationTop === color) continue;

        if (
          previousMove &&
          previousMove.from === to &&
          previousMove.to === from &&
          previousMove.color === color
        ) {
          continue;
        }

        candidates.push({ from, to, color, maxCount });
      }
    }

    if (candidates.length === 0) break;

    const chosen = candidates[
      Math.min(
        candidates.length - 1,
        Math.floor(Math.max(0, Math.min(0.999999, random())) * candidates.length),
      )
    ];

    const count = 1 + Math.floor(
      Math.max(0, Math.min(0.999999, random())) * chosen.maxCount,
    );

    for (let index = 0; index < count; index += 1) {
      tubes[chosen.from].pop();
      tubes[chosen.to].push(chosen.color);
    }

    previousMove = {
      from: chosen.from,
      to: chosen.to,
      color: chosen.color,
    };

    performedMoves += 1;
  }

  // Keep the level playable and visibly mixed even with an unusual
  // deterministic/random source. Continue with safe reverse moves.
  // Keep at least one empty tube available for the player.
  // A single reversible move creates a valid unsolved state without
  // consuming the final empty tube.
  const currentEmptyTubeCount = tubes.filter(
    (tube) => tube.length === 0,
  ).length;

  const puzzleIsSolved = tubes.every(
    (tube) => tube.length === 0 || isTubeComplete(tube),
  );

  if (
    (performedMoves === 0 || puzzleIsSolved) &&
    currentEmptyTubeCount > 1
  ) {
    const emptyIndex = tubes.findIndex((tube) => tube.length === 0);

    const sourceIndex = tubes.findIndex(
      (tube) => tube.length === TUBE_CAPACITY,
    );

    if (emptyIndex >= 0 && sourceIndex >= 0) {
      const source = tubes[sourceIndex];
      const destination = tubes[emptyIndex];

      const color = source[source.length - 1];

      source.pop();
      destination.push(color);
    }
  }

  return tubes;
}

export function findHint(tubes: Tubes): TubeMove | null {
  const moves = getLegalMoves(tubes);
  if (moves.length === 0) return null;

  const completingMove = moves.find((move) => {
    const destination = tubes[move.to];
    return destination.length + move.count === TUBE_CAPACITY;
  });

  return completingMove ?? moves[0];
}
