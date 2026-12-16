export const COLS = 5;
export const ROWS = 6;
export type Board = (bigint | null)[];
export const emptyBoard = (): Board => Array(COLS * ROWS).fill(null);

// The board fills from the top. A new tile occupies the first empty slot in the chosen column.
export function landing(board: Board, col: number) {
  if (!Number.isInteger(col) || col < 0 || col >= COLS) return -1;
  for (let r = 0; r < ROWS; r++) if (board[r * COLS + col] === null) return r * COLS + col;
  return -1;
}

export function groupAt(board: Board, anchor: number): number[] {
  const value = board[anchor];
  if (value == null) return [];
  const seen = new Set([anchor]), queue = [anchor];
  for (let i = 0; i < queue.length; i++) {
    const n = queue[i], r = Math.floor(n / COLS), c = n % COLS;
    for (const [y, x] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) {
      const k = y * COLS + x;
      if (y >= 0 && y < ROWS && x >= 0 && x < COLS && !seen.has(k) && board[k] === value) {
        seen.add(k); queue.push(k);
      }
    }
  }
  return queue;
}

export function findMatch(board: Board, anchor: number): number[] {
  const first = groupAt(board, anchor);
  if (first.length > 1) return first;
  for (let i = 0; i < board.length; i++) {
    const group = groupAt(board, i);
    if (group.length > 1) return group;
  }
  return [];
}

// After merges, every column compacts upward so tiles remain attached to the top.
export function gravity(board: Board, anchor: number) {
  const next = emptyBoard(); let tracked = -1;
  for (let c = 0; c < COLS; c++) {
    let dest = 0;
    for (let r = 0; r < ROWS; r++) {
      const i = r * COLS + c;
      if (board[i] === null) continue;
      const j = dest++ * COLS + c;
      next[j] = board[i];
      if (i === anchor) tracked = j;
    }
  }
  return { board: next, anchor: tracked };
}

// N connected equal tiles merge into V × 2^(N - 1); values stay exact with BigInt.
export function merge(board: Board, group: number[]) {
  const anchor = group[0], value = board[anchor]! * (BigInt(2) ** BigInt(group.length - 1));
  const next = [...board];
  group.forEach(i => next[i] = null);
  next[anchor] = value;
  return { board: next, anchor, value };
}

export function* resolve(board: Board, anchor: number) {
  for (;;) {
    const group = findMatch(board, anchor);
    if (!group.length) return;
    const result = merge(board, group);
    const settled = gravity(result.board, result.anchor);
    yield { ...result, group, settled };
    board = settled.board;
    anchor = settled.anchor;
  }
}

function randomPowerIndex(maxValue: bigint, random = Math.random) {
  const max = maxValue > BigInt(2) ? maxValue : BigInt(2);
  const bits = max.toString(2).length - 1; // 2 -> 1, 4 -> 2, 8 -> 3 ...
  return 1 + Math.floor(random() * bits);
}

// Generates any power-of-two tile from 2 up to the current highest unlocked tile.
export function nextValue(maxValue: bigint = BigInt(2), random = Math.random) {
  const power = randomPowerIndex(maxValue, random);
  return BigInt(1) << BigInt(power);
}

export function formatValue(value: bigint) {
  const s = value.toString();
  if (s.length <= 4) return s;
  const units = ["", "K", "M", "B", "T", "Qa", "Qi"];
  const k = Math.floor((s.length - 1) / 3);
  if (k >= units.length) return `${s[0]}.${s.slice(1, 3)}e${s.length - 1}`;
  const digits = s.length - k * 3;
  return `${s.slice(0, digits)}${digits < s.length ? "." + s.slice(digits, digits + 1) : ""}${units[k]}`;
}
