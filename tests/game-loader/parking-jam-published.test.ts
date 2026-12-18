import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getGameRegistryEntry } from "@/core/game-loader";
import { createParkingLevel, getStars, moveVehicle, type ParkingState } from "@/games/parking-jam-3d/model";

describe("Parking Jam 3D publication", () => {
  it("is published and registered as a 3D puzzle", () => {
    const game = games.find((item) => item.slug === "parking-jam-3d");
    expect(game?.status).toBe("published");
    expect(game?.type).toBe("3d");
    expect(game?.category).toBe("puzzle");
    expect(getGameRegistryEntry("parking-jam-3d")?.id).toBe("game-008");
  });

  it("creates campaign levels with gradually increasing vehicle counts", () => {
    expect(createParkingLevel(1).vehicles.length).toBeLessThan(createParkingLevel(30).vehicles.length);
    expect(createParkingLevel(1).obstacles).toHaveLength(0);
    expect(createParkingLevel(15).obstacles.length).toBeGreaterThan(0);
    expect(createParkingLevel(30).stage).toBe("Advanced");
  });

  it("moves a vehicle along its lane and removes it after exiting", () => {
    const state: ParkingState = {
      vehicles: [{ id: "car", x: 4, y: 1, length: 2, orientation: "horizontal", color: "red" }],
      moves: 0, exited: 0,
    };
    const next = moveVehicle(state, [], "car", 4);
    expect(next?.vehicles).toHaveLength(0);
    expect(next?.exited).toBe(1);
    expect(next?.moves).toBe(1);
  });

  it("does not allow a vehicle to pass through another car", () => {
    const state: ParkingState = {
      vehicles: [
        { id: "a", x: 0, y: 0, length: 2, orientation: "horizontal", color: "red" },
        { id: "b", x: 3, y: 0, length: 2, orientation: "horizontal", color: "blue" },
      ], moves: 0, exited: 0,
    };
    expect(moveVehicle(state, [], "a", 3)).toBeNull();
  });

  it("awards stars according to move efficiency", () => {
    expect(getStars(5, 5, 15)).toBe(3);
    expect(getStars(9, 5, 15)).toBe(2);
    expect(getStars(14, 5, 15)).toBe(1);
  });
});
