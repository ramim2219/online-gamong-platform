export type Cell = { x: number; y: number };
export type Direction =
  | "up" | "down" | "left" | "right"
  | "up-left" | "up-right" | "down-left" | "down-right";
export type FoodKind =
  | "red" | "golden" | "ice" | "shield" | "shrink" | "double";
export type HazardKind = "rock" | "vine" | "barrier";
export interface FoodItem extends Cell { kind: FoodKind; expiresAt?: number }
export interface Hazard extends Cell { kind: HazardKind; active?: boolean; warning?: boolean }

export const SIZE = 25;
export const DIRECTION_VECTORS: Record<Direction, Cell> = {
  up: { x: 0, y: -1 }, down: { x: 0, y: 1 },
  left: { x: -1, y: 0 }, right: { x: 1, y: 0 },
  "up-left": { x: -1, y: -1 }, "up-right": { x: 1, y: -1 },
  "down-left": { x: -1, y: 1 }, "down-right": { x: 1, y: 1 },
};
export const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;
const opposite = (a: Direction, b: Direction) => {
  const av = DIRECTION_VECTORS[a], bv = DIRECTION_VECTORS[b];
  return av.x === -bv.x && av.y === -bv.y;
};

export class SnakeModel {
  body: Cell[] = [{ x: 12, y: 12 }, { x: 11, y: 12 }, { x: 10, y: 12 }];
  previousBody: Cell[] = this.body.map(p => ({ ...p }));
  direction: Direction = "right";
  queue: Direction[] = [];
  apples = 0;
  score = 0;
  elapsed = 0;
  combo = 0;
  lastApple = -Infinity;
  wallAt = Infinity;
  dead = false;
  evolutions = 0;
  food: Cell;
  foodKind: FoodKind = "red";
  bonusFood: FoodItem[] = [];
  obstacles: Hazard[] = [];
  shieldCharges = 0;
  iceUntil = 0;
  doubleUntil = 0;
  nextBonusAt = 15000;
  nextEventAt = 45000;
  eventUntil = 0;
  eventName = "";
  portalPair: [Cell, Cell] | null = null;
  lastCollectedKind: FoodKind | null = null;
  private random: () => number;

  constructor(random = Math.random) {
    this.random = random;
    this.food = this.spawnCell();
    this.refreshObstacles();
  }

  get level() { return 1 + Math.floor(this.apples / 5); }
  get interval() {
    const base = Math.max(65, 220 - (this.level - 1) * 15);
    const ice = this.elapsed < this.iceUntil ? 1.35 : 1;
    const rush = this.eventName === "Speed Rush" && this.elapsed < this.eventUntil ? 0.8 : 1;
    return Math.max(65, Math.round(base * ice * rush));
  }
  get walls() { return this.level >= 5 && this.elapsed >= this.wallAt; }
  get stage() { return Math.min(4, Math.floor((this.level - 1) / 5)); }
  get comboMultiplier() {
    return this.combo >= 10 ? 3 : this.combo >= 8 ? 2.5 :
      this.combo >= 5 ? 2 : this.combo >= 3 ? 1.5 : 1;
  }
  get occupied() {
    return [...this.body, ...this.obstacles, ...this.bonusFood, this.food];
  }

  private isOccupied(p: Cell) {
    return this.body.some(c => same(c, p)) ||
      this.obstacles.some(c => same(c, p)) ||
      this.bonusFood.some(c => same(c, p)) ||
      same(this.food, p) ||
      (this.portalPair?.some(c => same(c, p)) ?? false);
  }

  spawnCell(exclude: Cell[] = []): Cell {
    const free: Cell[] = [];
    for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) {
      const p = { x, y };
      if (!this.body.some(c => same(c, p)) &&
        !this.obstacles.some(c => same(c, p)) &&
        !exclude.some(c => same(c, p))) free.push(p);
    }
    if (!free.length) return { x: -1, y: -1 };
    return free[Math.floor(this.random() * free.length)];
  }

  turn(d: Direction) {
    const planned = this.queue[this.queue.length - 1] ?? this.direction;
    if (this.queue.length < 2 && !opposite(planned, d) && planned !== d) this.queue.push(d);
  }

  private hasSafeRoute(): boolean {
    const start = this.body[0];
    const target = this.food;
    if (!start || !target) return true;
    const blocked = new Set<string>();
    for (const cell of this.body.slice(1)) blocked.add(`${cell.x},${cell.y}`);
    for (const hazard of this.obstacles) blocked.add(`${hazard.x},${hazard.y}`);
    const queue: Cell[] = [start];
    const visited = new Set<string>([`${start.x},${start.y}`]);
    const steps: Cell[] = [
      { x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 },
      { x: -1, y: -1 }, { x: 1, y: -1 }, { x: -1, y: 1 }, { x: 1, y: 1 },
    ];
    while (queue.length) {
      const current = queue.shift()!;
      if (same(current, target)) return true;
      for (const step of steps) {
        let x = current.x + step.x, y = current.y + step.y;
        if (!this.walls) { x = (x + SIZE) % SIZE; y = (y + SIZE) % SIZE; }
        if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) continue;
        const key = `${x},${y}`;
        if (visited.has(key) || blocked.has(key)) continue;
        visited.add(key);
        queue.push({ x, y });
      }
    }
    return false;
  }

  private refreshObstacles() {
    const target = Math.min(62, Math.max(0, (this.level - 2) * 2));
    let attempts = 0;
    while (this.obstacles.length < target && attempts < target * 12) {
      attempts++;
      const vector = DIRECTION_VECTORS[this.direction];
      const forward = {
        x: (this.body[0].x + vector.x + SIZE) % SIZE,
        y: (this.body[0].y + vector.y + SIZE) % SIZE,
      };
      const p = this.spawnCell([forward]);
      if (p.x < 0) break;
      const kind: HazardKind = this.level >= 7 && this.obstacles.length % 4 === 3
        ? "barrier" : this.level >= 5 && this.obstacles.length % 3 === 2
          ? "vine" : "rock";
      const hazard: Hazard = { ...p, kind, active: kind !== "barrier" };
      this.obstacles.push(hazard);
      if (!this.hasSafeRoute()) this.obstacles.pop();
      if (this.obstacles.length < target && !this.hasSafeRoute()) break;
    }
  }

  private addBonusFood() {
    if (this.bonusFood.length >= 1 || this.level < 2) return;
    const p = this.spawnCell();
    if (p.x < 0) return;
    const roll = this.random();
    const kind: FoodKind = roll < 0.22 ? "golden" : roll < 0.4 ? "ice" :
      roll < 0.58 ? "shield" : roll < 0.76 ? "shrink" : "double";
    this.bonusFood.push({ ...p, kind, expiresAt: this.elapsed + 8000 });
  }

  private applyFood(kind: FoodKind): number {
    this.lastCollectedKind = kind;
    if (kind === "red" || kind === "golden") {
      this.combo = this.elapsed - this.lastApple <= 8000 ? this.combo + 1 : 1;
      this.lastApple = this.elapsed;
      const base = kind === "golden" ? 50 : 10;
      const multiplier = this.elapsed < this.doubleUntil ? 2 : 1;
      const points = Math.round(base * this.comboMultiplier * multiplier);
      this.score += points;
      this.apples += kind === "red" ? 1 : 0;
      if (kind === "golden") this.body.push({ ...this.body[this.body.length - 1] });
      if (this.apples > 0 && this.apples % 5 === 0) {
        this.refreshObstacles();
        if (this.level >= 10 && !this.portalPair) {
          const a = this.spawnCell();
          const b = this.spawnCell([a]);
          if (a.x >= 0 && b.x >= 0) this.portalPair = [a, b];
        }
      }
      return points;
    }
    this.combo = 0;
    if (kind === "ice") { this.score += 20; this.iceUntil = this.elapsed + 5000; return 20; }
    if (kind === "shield") { this.shieldCharges = Math.min(1, this.shieldCharges + 1); return 0; }
    if (kind === "shrink") { this.body.length = Math.max(3, Math.ceil(this.body.length * 0.8)); return 0; }
    this.doubleUntil = this.elapsed + 10000;
    return 0;
  }

  tick() {
    if (this.dead) return 0;
    this.previousBody = this.body.map(p => ({ ...p }));
    if (this.queue.length) this.direction = this.queue.shift()!;
    const v = DIRECTION_VECTORS[this.direction];
    let h = { x: this.body[0].x + v.x, y: this.body[0].y + v.y };
    if (this.walls && (h.x < 0 || h.y < 0 || h.x >= SIZE || h.y >= SIZE)) {
      if (this.shieldCharges) this.shieldCharges--; else { this.dead = true; return 0; }
      h = { ...this.body[0] };
    } else {
      h = { x: (h.x + SIZE) % SIZE, y: (h.y + SIZE) % SIZE };
    }

    const portal = this.portalPair?.find(p => same(p, h));
    if (portal && this.portalPair) {
      const exit = this.portalPair.find(p => p !== portal)!;
      if (!this.isOccupied(exit)) h = { ...exit };
    }

    const eatenBonus = this.bonusFood.find(f => same(f, h));
    const eatsMain = same(h, this.food);
    const grows = eatsMain || Boolean(eatenBonus && (eatenBonus.kind === "red" || eatenBonus.kind === "golden"));
    const collisionBody = grows ? this.body : this.body.slice(0, -1);
    const hazard = this.obstacles.find(o => same(o, h) && (o.kind !== "barrier" || o.active));
    const hit = collisionBody.some(c => same(c, h)) || Boolean(hazard);
    if (hit) {
      if (this.shieldCharges) {
        this.shieldCharges--;
        return 0;
      }
      this.dead = true;
      return 0;
    }

    this.body.unshift(h);
    if (!grows) this.body.pop();

    let points = 0;
    if (eatsMain) {
      points += this.applyFood(this.foodKind);
      this.food = this.spawnCell();
      this.foodKind = "red";
    }
    if (eatenBonus) {
      points += this.applyFood(eatenBonus.kind);
      this.bonusFood = this.bonusFood.filter(f => f !== eatenBonus);
    }

    if (this.body.length >= 250) {
      this.body.length = Math.max(3, Math.floor(this.body.length * 0.6));
      this.evolutions++;
      this.shieldCharges = 1;
    }
    if (this.elapsed >= this.nextBonusAt) {
      this.addBonusFood();
      this.nextBonusAt = this.elapsed + 15000;
    }
    this.bonusFood = this.bonusFood.filter(f => (f.expiresAt ?? 0) > this.elapsed);
    if (this.elapsed >= this.nextEventAt && this.level >= 5) {
      const events = ["Apple Rain", "Golden Rush", "Slow Jungle", "Speed Rush", "Double Score", "Shrink Festival"];
      this.eventName = events[Math.floor(this.random() * events.length)];
      this.eventUntil = this.elapsed + 10000;
      this.nextEventAt = this.elapsed + 45000;
      if (this.eventName === "Double Score") this.doubleUntil = this.eventUntil;
      if (this.eventName === "Golden Rush") this.addBonusFood();
    }
    if (this.elapsed >= this.eventUntil) this.eventName = "";
    for (const o of this.obstacles) {
      if (o.kind !== "barrier") continue;
      const phase = this.elapsed % 6000;
      o.warning = (phase >= 2500 && phase < 3000) || phase >= 5500;
      o.active = phase < 2500;
    }
    if (this.elapsed >= this.wallAt) this.wallAt = Infinity;
    if (this.level === 5 && this.wallAt === Infinity && this.apples === 20) this.wallAt = this.elapsed + 3000;
    return points;
  }
}
