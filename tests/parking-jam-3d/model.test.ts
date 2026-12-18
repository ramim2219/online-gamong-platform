import { describe, expect, it } from "vitest";
import {
  GRID_SIZE,
  canMoveVehicle,
  createParkingLevel,
  getStars,
  isLevelComplete,
  moveVehicle,
  type Obstacle,
  type ParkingState,
} from "@/games/parking-jam-3d/model";

function hasExitSequence(
  state: ParkingState,
  obstacles: Obstacle[],
): boolean {
  const remaining = state.vehicles.map((vehicle) => ({ ...vehicle }));
  while (remaining.length > 0) {
    const next = remaining.find((vehicle) => {
      const distances = vehicle.orientation === "horizontal"
        ? [-(vehicle.x + vehicle.length), GRID_SIZE - vehicle.x]
        : [-(vehicle.y + vehicle.length), GRID_SIZE - vehicle.y];
      return distances.some((distance) =>
        canMoveVehicle(remaining, obstacles, vehicle.id, distance),
      );
    });
    if (!next) return false;
    remaining.splice(remaining.findIndex((vehicle) => vehicle.id === next.id), 1);
  }
  return true;
}

describe("Parking Jam 3D puzzle model", () => {
  it("creates all 30 campaign levels with the documented difficulty stages", () => {
    const first = createParkingLevel(1);
    const tenth = createParkingLevel(10);
    const eleventh = createParkingLevel(11);
    const twentieth = createParkingLevel(20);
    const twentyFirst = createParkingLevel(21);
    const final = createParkingLevel(30);

    expect(first.vehicles.length).toBeGreaterThanOrEqual(4);
    expect(first.vehicles.length).toBeLessThanOrEqual(6);
    expect(tenth.stage).toBe("Beginner");
    expect(eleventh.stage).toBe("Intermediate");
    expect(twentieth.vehicles.length).toBeLessThanOrEqual(10);
    expect(twentyFirst.stage).toBe("Advanced");
    expect(final.vehicles.length).toBeLessThanOrEqual(16);
  });

  it("keeps generated levels solvable and obstacle-free in beginner levels", () => {
    for (let level = 1; level <= 30; level += 1) {
      const data = createParkingLevel(level);
      expect(hasExitSequence({
        vehicles: data.vehicles,
        moves: 0,
        exited: 0,
      }, data.obstacles)).toBe(true);
      if (level <= 10) expect(data.obstacles).toHaveLength(0);
    }
  });

  it("moves a vehicle along its orientation and removes it after a complete exit", () => {
    const state: ParkingState = {
      vehicles: [
        { id: "car", x: 4, y: 1, length: 2, orientation: "horizontal", color: "red" },
      ],
      moves: 0,
      exited: 0,
    };
    const next = moveVehicle(state, [], "car", 2);
    expect(next?.vehicles).toHaveLength(0);
    expect(next?.exited).toBe(1);
    expect(next?.moves).toBe(1);
    expect(isLevelComplete(next!)).toBe(true);
  });

  it("does not allow a vehicle to pass through another vehicle", () => {
    const vehicles: ParkingState["vehicles"] = [
      { id: "a", x: 0, y: 0, length: 2, orientation: "horizontal", color: "red" },
      { id: "b", x: 3, y: 0, length: 2, orientation: "horizontal", color: "blue" },
    ];
    expect(canMoveVehicle(vehicles, [], "a", 3)).toBe(false);
  });

  it("does not allow a vehicle to pass through an obstacle", () => {
    const vehicles: ParkingState["vehicles"] = [
      { id: "a", x: 0, y: 0, length: 2, orientation: "horizontal", color: "red" },
    ];
    expect(canMoveVehicle(vehicles, [
      { id: "barrier", x: 3, y: 0, kind: "barrier" },
    ], "a", 2)).toBe(false);
  });

  it("awards stars based on move efficiency", () => {
    expect(getStars(5, 5, 15)).toBe(3);
    expect(getStars(9, 5, 15)).toBe(2);
    expect(getStars(14, 5, 15)).toBe(1);
  });
});
