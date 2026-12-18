export const GRID_SIZE = 6;

export type Orientation = "horizontal" | "vertical";
export type VehicleColor = "red" | "blue" | "yellow" | "green" | "purple" | "cyan" | "orange" | "white";
export type ObstacleKind = "cone" | "barrier" | "concrete" | "hazard";

export interface Vehicle {
  id: string;
  x: number;
  y: number;
  length: 2 | 3;
  orientation: Orientation;
  color: VehicleColor;
  isTarget?: boolean;
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  kind: ObstacleKind;
}

export interface ParkingLevel {
  level: number;
  vehicles: Vehicle[];
  obstacles: Obstacle[];
  moveLimit: number;
  optimalMoves: number;
  stage: "Beginner" | "Intermediate" | "Advanced";
}

export interface ParkingState {
  vehicles: Vehicle[];
  moves: number;
  exited: number;
}

const COLORS: VehicleColor[] = ["red", "blue", "yellow", "green", "purple", "cyan", "orange", "white"];

function seeded(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function cells(vehicle: Vehicle, x = vehicle.x, y = vehicle.y): Array<[number, number]> {
  return Array.from({ length: vehicle.length }, (_, i) => [
    x + (vehicle.orientation === "horizontal" ? i : 0),
    y + (vehicle.orientation === "vertical" ? i : 0),
  ]);
}

export function createParkingLevel(level: number): ParkingLevel {
  const safeLevel = Math.max(1, Math.floor(level));
  const stage: ParkingLevel["stage"] = safeLevel <= 10 ? "Beginner" : safeLevel <= 20 ? "Intermediate" : "Advanced";
  const vehicleCount = safeLevel <= 10
    ? Math.min(6, 3 + Math.ceil(safeLevel * 0.3))
    : safeLevel <= 20
      ? Math.min(10, 6 + Math.ceil((safeLevel - 10) * 0.4))
      : Math.min(16, 10 + Math.ceil((safeLevel - 20) * 0.6));
  const random = seeded(safeLevel * 7919 + 41);
  const occupied = new Set<string>();
  let vehicles: Vehicle[] = [];

  // Keep the target car in the central horizontal lane, facing the right-side exit.
  const targetY = 2 + (safeLevel % 2);
  const target: Vehicle = {
    id: "target",
    x: 1,
    y: targetY,
    length: 2,
    orientation: "horizontal",
    color: "red",
    isTarget: true,
  };
  vehicles.push(target);
  cells(target).forEach(([x, y]) => occupied.add(`${x},${y}`));

  let attempts = 0;
  while (vehicles.length < vehicleCount && attempts < 10000) {
    attempts++;
    const orientation: Orientation = random() > 0.48 ? "vertical" : "horizontal";
    const length: 2 | 3 = random() > (safeLevel < 11 ? 0.90 : safeLevel < 21 ? 0.94 : 0.97) ? 3 : 2;
    const x = Math.floor(random() * (GRID_SIZE - (orientation === "horizontal" ? length : 1) + 1));
    const y = Math.floor(random() * (GRID_SIZE - (orientation === "vertical" ? length : 1) + 1));
    const candidate: Vehicle = {
      id: `car-${vehicles.length}`,
      x, y, length, orientation,
      color: COLORS[1 + Math.floor(random() * (COLORS.length - 1))],
    };
    const occupiedCells = cells(candidate);
    if (occupiedCells.some(([cx, cy]) => occupied.has(`${cx},${cy}`))) continue;
    vehicles.push(candidate);
    occupiedCells.forEach(([cx, cy]) => occupied.add(`${cx},${cy}`));
  }

  const obstacles: Obstacle[] = [];
  const obstacleCount = safeLevel <= 10 ? 0 : safeLevel <= 20 ? Math.min(3, Math.floor((safeLevel - 10) / 4)) : Math.min(6, 2 + Math.floor((safeLevel - 20) / 2));
  const kinds: ObstacleKind[] = ["cone", "barrier", "concrete", "hazard"];
  attempts = 0;
  while (obstacles.length < obstacleCount && attempts < 500) {
    attempts++;
    const x = Math.floor(random() * GRID_SIZE);
    const y = Math.floor(random() * GRID_SIZE);
    // Keep the target's row and all outer exit lanes clear.
    if (y === targetY || x === 0 || x === GRID_SIZE - 1 || occupied.has(`${x},${y}`)) continue;
    occupied.add(`${x},${y}`);
    obstacles.push({ id: `obstacle-${obstacles.length}`, x, y, kind: kinds[Math.floor(random() * kinds.length)] });
  }

  // Keep generated puzzles fair: every campaign layout must have a clear
  // exit sequence. If random placement creates a deadlock, use a guaranteed
  // solvable fallback layout rather than shipping an impossible level.
  while (obstacles.length > 0 && !hasDirectExitSequence(vehicles, obstacles)) {
    obstacles.pop();
  }

  if (vehicles.length !== vehicleCount || !hasDirectExitSequence(vehicles, obstacles)) {
    vehicles = createSolvableFallback(vehicleCount);
    obstacles.length = 0;
  }

  return {
    level: safeLevel,
    vehicles,
    obstacles,
    stage,
    optimalMoves: Math.max(4, vehicleCount + Math.floor(safeLevel / 5)),
    moveLimit: Math.max(8, vehicleCount * 2 + Math.floor(safeLevel / 2)),
  };
}

function createSolvableFallback(count: number): Vehicle[] {
  const vehicles: Vehicle[] = [];
  for (let index = 0; index < count; index++) {
    const row = index % GRID_SIZE;
    const slot = Math.floor(index / GRID_SIZE);
    vehicles.push({
      id: index === 0 ? "target" : `car-${index}`,
      x: slot * 2,
      y: row,
      length: 2,
      orientation: "horizontal",
      color: index === 0 ? "red" : COLORS[index % COLORS.length],
      ...(index === 0 ? { isTarget: true } : {}),
    });
  }
  return vehicles;
}

function hasDirectExitSequence(
  initialVehicles: Vehicle[],
  obstacles: Obstacle[],
): boolean {
  const remaining = initialVehicles.map((vehicle) => ({ ...vehicle }));
  while (remaining.length > 0) {
    const exitable = remaining.find((vehicle) => {
      const distance = vehicle.orientation === "horizontal"
        ? [-(vehicle.x + vehicle.length), GRID_SIZE - vehicle.x]
        : [-(vehicle.y + vehicle.length), GRID_SIZE - vehicle.y];
      return distance.some((delta) =>
        canMoveVehicle(remaining, obstacles, vehicle.id, delta)
      );
    });
    if (!exitable) return false;
    remaining.splice(remaining.findIndex((vehicle) => vehicle.id === exitable.id), 1);
  }
  return true;
}

export function cloneParkingState(state: ParkingState): ParkingState {
  return { vehicles: state.vehicles.map((vehicle) => ({ ...vehicle })), moves: state.moves, exited: state.exited };
}

export function canMoveVehicle(
  vehicles: Vehicle[],
  obstacles: Obstacle[],
  vehicleId: string,
  delta: number,
): boolean {
  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle || !Number.isInteger(delta) || delta === 0) return false;
  const dx = vehicle.orientation === "horizontal" ? Math.sign(delta) : 0;
  const dy = vehicle.orientation === "vertical" ? Math.sign(delta) : 0;
  const steps = Math.abs(delta);
  const otherVehicles = vehicles.filter((item) => item.id !== vehicleId);
  const obstacleCells = new Set(obstacles.map((item) => `${item.x},${item.y}`));

  for (let step = 1; step <= steps; step++) {
    const x = vehicle.x + dx * step;
    const y = vehicle.y + dy * step;
    const nextCells = cells(vehicle, x, y);
    for (const [cx, cy] of nextCells) {
      if (cx < 0 || cy < 0 || cx >= GRID_SIZE || cy >= GRID_SIZE) continue;
      if (obstacleCells.has(`${cx},${cy}`)) return false;
      if (otherVehicles.some((other) => cells(other).some(([ox, oy]) => ox === cx && oy === cy))) return false;
    }
  }
  const finalX = vehicle.x + dx * steps;
  const finalY = vehicle.y + dy * steps;
  const finalCells = cells(vehicle, finalX, finalY);
  const fullyOutside = finalCells.every(([cx, cy]) =>
    cx < 0 || cy < 0 || cx >= GRID_SIZE || cy >= GRID_SIZE
  );
  const fullyInside = finalCells.every(([cx, cy]) =>
    cx >= 0 && cy >= 0 && cx < GRID_SIZE && cy < GRID_SIZE
  );
  return fullyOutside || fullyInside;
}

export function moveVehicle(state: ParkingState, obstacles: Obstacle[], vehicleId: string, delta: number): ParkingState | null {
  if (!canMoveVehicle(state.vehicles, obstacles, vehicleId, delta)) return null;
  const vehicle = state.vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) return null;
  const dx = vehicle.orientation === "horizontal" ? delta : 0;
  const dy = vehicle.orientation === "vertical" ? delta : 0;
  const nextVehicles = state.vehicles.map((item) => item.id === vehicleId ? { ...item, x: item.x + dx, y: item.y + dy } : { ...item });
  const moved = nextVehicles.find((item) => item.id === vehicleId)!;
  const exited = cells(moved).every(([x, y]) => x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE);
  return {
    vehicles: exited ? nextVehicles.filter((item) => item.id !== vehicleId) : nextVehicles,
    moves: state.moves + 1,
    exited: state.exited + (exited ? 1 : 0),
  };
}

export function getStars(moves: number, optimalMoves: number, moveLimit: number): 1 | 2 | 3 {
  if (moves <= optimalMoves) return 3;
  if (moves <= Math.floor((optimalMoves + moveLimit) / 2)) return 2;
  return 1;
}

export function isLevelComplete(state: ParkingState): boolean {
  return state.vehicles.length === 0;
}

export function getVehicleCells(vehicle: Vehicle): Array<[number, number]> {
  return cells(vehicle);
}
