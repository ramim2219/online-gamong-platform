import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameSDK, type IGame } from "@/core/game-sdk";

describe("Terminal session failures", () => {
  let sdk: GameSDK;
  let game: IGame;
  let container: HTMLDivElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    sdk = new GameSDK({ gameId: "hardening-test", container });
    game = {
      initialize: vi.fn(),
      start: vi.fn(),
      pause: vi.fn(),
      resume: vi.fn(),
      restart: vi.fn(),
      destroy: vi.fn(),
    };
  });

  afterEach(() => {
    sdk.destroy();
    container.remove();
    vi.restoreAllMocks();
  });

  it("releases a failed initialization exactly once", async () => {
    vi.mocked(game.initialize).mockRejectedValue(new Error("init failed"));
    await expect(sdk.initialize(game)).rejects.toThrow("init failed");
    expect(sdk.state.current).toBe("error");
    expect(game.destroy).toHaveBeenCalledOnce();
    sdk.destroy();
    expect(game.destroy).toHaveBeenCalledOnce();
  });

  it("releases a game when start throws", async () => {
    await sdk.initialize(game);
    vi.mocked(game.start).mockImplementation(() => { throw new Error("start failed"); });
    const error = vi.fn();
    sdk.events.on("error", error);
    sdk.start();
    expect(sdk.state.current).toBe("error");
    expect(game.destroy).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledOnce();
  });

  it("blocks resume and restart after runtime failure", async () => {
    await sdk.initialize(game);
    sdk.start();
    sdk.reportError(new Error("runtime failed"));
    sdk.resume();
    sdk.restart();
    sdk.input.press("pause");
    expect(sdk.state.current).toBe("error");
    expect(game.resume).not.toHaveBeenCalled();
    expect(game.restart).not.toHaveBeenCalled();
  });

  it("reports a terminal error only once", async () => {
    await sdk.initialize(game);
    const error = vi.fn();
    sdk.events.on("error", error);
    sdk.reportError("first");
    sdk.reportError("second");
    expect(error).toHaveBeenCalledOnce();
    expect(game.destroy).toHaveBeenCalledOnce();
  });

  it("stops the active timer on failure", async () => {
    const clock = vi.spyOn(performance, "now").mockReturnValue(100);
    await sdk.initialize(game);
    sdk.start();
    clock.mockReturnValue(350);
    sdk.reportError("failure");
    clock.mockReturnValue(1000);
    expect(sdk.duration).toBe(250);
  });

  it("owns the game before publishing initializing state", async () => {
    sdk.events.on("state-change", ({ current }) => {
      if (current === "initializing") sdk.destroy();
    });
    await sdk.initialize(game);
    expect(game.initialize).not.toHaveBeenCalled();
    expect(game.destroy).toHaveBeenCalledOnce();
    expect(sdk.state.current).toBe("destroyed");
  });

  it("does not start after a state listener destroys the session", async () => {
    await sdk.initialize(game);
    sdk.events.on("state-change", ({ current }) => {
      if (current === "running") sdk.destroy();
    });
    sdk.start();
    expect(game.start).not.toHaveBeenCalled();
    expect(sdk.state.current).toBe("destroyed");
  });
});
