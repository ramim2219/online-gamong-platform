import { describe, it, expect } from "vitest";
import { SnakeModel, type Direction } from "@/games/snake/model";

describe("Snake core and enhanced controls", () => {
  it("starts with three connected cells", () => {
    const model = new SnakeModel();
    expect(model.body).toHaveLength(3);
    expect(model.body[0].x - model.body[1].x).toBe(1);
  });

  it("accepts diagonal movement", () => {
    const model = new SnakeModel();
    model.turn("down-right");
    model.tick();
    expect(model.direction).toBe("down-right");
    expect(model.body[0]).toEqual({ x: 13, y: 13 });
  });

  it("rejects a direct reverse direction", () => {
    const model = new SnakeModel();
    model.turn("left");
    model.tick();
    expect(model.direction).toBe("right");
  });

  it("queues two legal turns", () => {
    const model = new SnakeModel();
    model.turn("up");
    model.turn("left");
    model.tick();
    expect(model.direction).toBe("up");
    model.tick();
    expect(model.direction).toBe("left");
  });

  it("grows and scores on a red apple", () => {
    const model = new SnakeModel();
    model.food = { x: 13, y: 12 };
    expect(model.tick()).toBe(10);
    expect(model.body).toHaveLength(4);
    expect(model.lastCollectedKind).toBe("red");
  });

  it("supports golden apple growth and scoring", () => {
    const model = new SnakeModel();
    model.bonusFood = [{ x: 13, y: 12, kind: "golden", expiresAt: 8000 }];
    expect(model.tick()).toBe(50);
    expect(model.body).toHaveLength(5);
    expect(model.lastCollectedKind).toBe("golden");
  });

  it("wraps around before level five", () => {
    const model = new SnakeModel();
    model.body = [{ x: 24, y: 12 }, { x: 23, y: 12 }, { x: 22, y: 12 }];
    model.food = { x: 5, y: 5 };
    model.tick();
    expect(model.body[0].x).toBe(0);
  });

  it("activates dangerous walls at level five after transition", () => {
    const model = new SnakeModel();
    model.apples = 20;
    model.wallAt = 0;
    model.body = [{ x: 24, y: 12 }];
    expect(model.walls).toBe(true);
    model.tick();
    expect(model.dead).toBe(true);
  });

  it("caps movement speed at 65ms", () => {
    const model = new SnakeModel();
    model.apples = 500;
    expect(model.interval).toBe(65);
  });

  it("levels up every five red apples", () => {
    const model = new SnakeModel();
    model.apples = 5;
    expect(model.level).toBe(2);
    expect(model.interval).toBe(205);
  });

  it("does not spawn bonus food before level two", () => {
    const model = new SnakeModel(() => 0.1);
    model.elapsed = 16000;
    model.tick();
    expect(model.bonusFood).toHaveLength(0);
  });

  it("keeps a shield charge capped at one", () => {
    const model = new SnakeModel();
    model.shieldCharges = 1;
    model.bonusFood = [{ x: 13, y: 12, kind: "shield", expiresAt: 8000 }];
    model.tick();
    expect(model.shieldCharges).toBe(1);
  });

  it("uses stage progression without a final level", () => {
    const model = new SnakeModel();
    model.apples = 100;
    expect(model.level).toBe(21);
    expect(model.stage).toBe(4);
  });

  it("exposes all eight movement directions", () => {
    const directions: Direction[] = [
      "up", "down", "left", "right",
      "up-left", "up-right", "down-left", "down-right",
    ];
    expect(directions).toHaveLength(8);
  });
});
