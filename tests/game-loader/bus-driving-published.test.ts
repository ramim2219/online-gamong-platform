import { describe, expect, it } from "vitest";
import { getPublicGameBySlug } from "@/lib/game-utils";
import { getGameRegistryEntry, isGameRegistered } from "@/core/game-loader";

describe("Bus Driving Simulator publication", () => {
  it("publishes the game as a Three.js driving game", () => {
    const game = getPublicGameBySlug("bus-driving-3d");
    expect(game).toBeDefined();
    expect(game?.status).toBe("published");
    expect(game?.engine).toBe("threejs");
  });

  it("loads through the shared registry", () => {
    const entry = getGameRegistryEntry("bus-driving-3d");
    expect(isGameRegistered("bus-driving-3d")).toBe(true);
    expect(entry?.id).toBe("game-008");
    expect(entry?.engine).toBe("threejs");
  });
});
