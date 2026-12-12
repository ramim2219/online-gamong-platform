import type { GameAction } from "../types/game.types";

import type { EventManager } from "./EventManager";

const DEFAULT_KEY_BINDINGS: Readonly<
  Record<string, GameAction>
> = {
  ArrowUp: "up",
  KeyW: "up",

  ArrowDown: "down",
  KeyS: "down",

  ArrowLeft: "left",
  KeyA: "left",

  ArrowRight: "right",
  KeyD: "right",

  Space: "jump",

  Enter: "action",

  Escape: "pause",
  KeyP: "pause",
};

export class InputManager {
  private enabled = false;
  private pauseOnly = false;
  private attached = false;

  private container: HTMLElement | null = null;

  private pressed = new Map<string, GameAction>();

  private readonly bindings: Readonly<
    Record<string, GameAction>
  >;

  constructor(
    private readonly events: EventManager,
    customBindings: Readonly<
      Record<string, GameAction>
    > = {}
  ) {
    this.bindings = {
      ...DEFAULT_KEY_BINDINGS,
      ...customBindings,
    };
  }

  private isEditable(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }

    return Boolean(
      target.closest(
        "input, textarea, select, button, a, [contenteditable]"
      )
    );
  }

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (
      !this.enabled ||
      this.isEditable(event.target) ||
      event.ctrlKey ||
      event.metaKey ||
      event.altKey
    ) {
      return;
    }

    const action = this.bindings[event.code];

    if (!action || (this.pauseOnly && action !== "pause")) {
      return;
    }

    event.preventDefault();

    if (event.repeat) {
      return;
    }

    this.press(action, `keyboard:${event.code}`);
  };

  private handleKeyUp = (event: KeyboardEvent): void => {
    this.release(`keyboard:${event.code}`);
  };

  private handleBlur = (): void => {
    this.clear();
  };

  attach(container: HTMLElement): void {
    if (this.attached) {
      return;
    }

    this.container = container;

    container.addEventListener(
      "keydown",
      this.handleKeyDown
    );

    window.addEventListener(
      "keyup",
      this.handleKeyUp
    );

    window.addEventListener(
      "blur",
      this.handleBlur
    );

    container.addEventListener(
      "focusout",
      this.handleBlur
    );

    this.attached = true;
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    this.pauseOnly = false;

    if (!enabled) {
      this.clear();
    }
  }

  setPauseOnly(): void {
    this.enabled = true;
    this.pauseOnly = true;
    this.clear();
  }

  press(
    action: GameAction,
    source = `virtual:${action}`
  ): void {
    if (
      !this.enabled ||
      this.pressed.has(source) ||
      (this.pauseOnly && action !== "pause")
    ) {
      return;
    }

    const wasPressed = this.isPressed(action);

    this.pressed.set(source, action);

    if (!wasPressed) {
      this.events.emit("input-down", action);
    }
  }

  release(source: string): void {
    const action = this.pressed.get(source);

    if (!action) {
      return;
    }

    this.pressed.delete(source);

    if (!this.isPressed(action)) {
      this.events.emit("input-up", action);
    }
  }

  isPressed(action: GameAction): boolean {
    return [...this.pressed.values()].includes(action);
  }

  clear(): void {
    const actions = new Set(this.pressed.values());

    this.pressed.clear();

    for (const action of actions) {
      this.events.emit("input-up", action);
    }
  }

  destroy(): void {
    this.setEnabled(false);

    if (this.attached) {
      this.container?.removeEventListener(
        "keydown",
        this.handleKeyDown
      );

      window.removeEventListener(
        "keyup",
        this.handleKeyUp
      );

      window.removeEventListener(
        "blur",
        this.handleBlur
      );

      this.container?.removeEventListener(
        "focusout",
        this.handleBlur
      );
    }

    this.container = null;

    this.attached = false;
  }
}