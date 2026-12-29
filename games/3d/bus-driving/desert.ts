// Where the desert lies, measured in road distance from the start of a game.
// It repeats and sits between two bridges, so a river never crosses the sand.
const CYCLE = 2776; // two bridge intervals
const START = 600;
const END = 1420;

// True when the point is inside the desert, or within `margin` of it.
export function isDesert(at: number, margin = 0): boolean {
  const p = (((at + margin) % CYCLE) + CYCLE) % CYCLE;
  return p >= START && p < END + margin * 2;
}
