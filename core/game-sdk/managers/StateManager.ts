import type { GameState } from "../types/game.types";

import type { EventManager } from "./EventManager";

const VALID_TRANSITIONS: Record<
  GameState,
  readonly GameState[]
> = {
  idle: ["initializing", "destroyed"],

  initializing: ["ready", "error", "destroyed"],

  ready: ["running", "error", "destroyed"],

  running: [
    "paused",
    "game-over",
    "error",
    "destroyed",
  ],

  paused: [
    "running",
    "game-over",
    "error",
    "destroyed",
  ],

  "game-over": [
    "running",
    "error",
    "destroyed",
  ],

  error: ["destroyed"],

  destroyed: [],
};

export class StateManager {
  private state: GameState = "idle";

  constructor(
    private readonly events: EventManager
  ) {}

  get current(): GameState {
    return this.state;
  }

  is(state: GameState): boolean {
    return this.state === state;
  }

  canTransition(nextState: GameState): boolean {
    return VALID_TRANSITIONS[this.state].includes(
      nextState
    );
  }

  transition(nextState: GameState): boolean {
    if (!this.canTransition(nextState)) {
      return false;
    }

    const previous = this.state;

    this.state = nextState;

    this.events.emit("state-change", {
      previous,
      current: nextState,
    });

    return true;
  }
}