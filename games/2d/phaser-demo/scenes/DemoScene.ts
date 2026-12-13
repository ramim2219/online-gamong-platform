
import Phaser from "phaser";

import { BaseGameScene } from "@/engines/phaser";

import {
  ANALOG_INPUT_EVENT,
  type AnalogInput,
} from "@/types/game-input";

import { DEMO_CONFIG } from "../demo.constants";

export class DemoScene extends BaseGameScene {
  private player!: Phaser.GameObjects.Arc;

  private coin!: Phaser.GameObjects.Arc;

  private timerText!: Phaser.GameObjects.Text;

  private remainingTime: number =
    DEMO_CONFIG.duration;

  private previousTimerValue = -1;

  private joystickDirection =
    new Phaser.Math.Vector2(0, 0);

  private moveDirection =
    new Phaser.Math.Vector2(0, 0);

  private analogInputTarget:
    HTMLCanvasElement | null = null;

  private unsubscribeState:
    (() => void) | null = null;

  constructor() {
    super(DEMO_CONFIG.sceneKey);
  }

  // =====================================
  // CREATE GAME
  // =====================================

  protected createGame(): void {
    this.createBackground();

    this.player = this.add.circle(
      DEMO_CONFIG.width / 2,
      DEMO_CONFIG.height / 2,
      DEMO_CONFIG.playerRadius,
      DEMO_CONFIG.colors.player
    );

    this.player.setStrokeStyle(
      3,
      DEMO_CONFIG.colors.playerBorder
    );

    this.coin = this.add.circle(
      100,
      100,
      DEMO_CONFIG.coinRadius,
      DEMO_CONFIG.colors.coin
    );

    this.coin.setStrokeStyle(
      2,
      DEMO_CONFIG.colors.coinBorder
    );

    this.timerText = this.add.text(
      DEMO_CONFIG.width / 2,
      20,
      "",
      {
        fontFamily: "Arial",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffffff",
      }
    );

    this.timerText.setOrigin(0.5, 0);

    this.timerText.setDepth(10);

    this.setupJoystickControls();

    this.resetGame();
  }

  // =====================================
  // BACKGROUND
  // =====================================

  private createBackground(): void {
    const graphics = this.add.graphics();

    graphics.fillStyle(
      DEMO_CONFIG.colors.background
    );

    graphics.fillRect(
      0,
      0,
      DEMO_CONFIG.width,
      DEMO_CONFIG.height
    );

    graphics.lineStyle(
      1,
      DEMO_CONFIG.colors.grid,
      0.7
    );

    const gridSize = 40;

    for (
      let x = 0;
      x <= DEMO_CONFIG.width;
      x += gridSize
    ) {
      graphics.lineBetween(
        x,
        0,
        x,
        DEMO_CONFIG.height
      );
    }

    for (
      let y = 0;
      y <= DEMO_CONFIG.height;
      y += gridSize
    ) {
      graphics.lineBetween(
        0,
        y,
        DEMO_CONFIG.width,
        y
      );
    }
  }

  // =====================================
  // JOYSTICK CONTROLS
  // =====================================

  private setupJoystickControls(): void {
    this.analogInputTarget =
      this.game.canvas;

    this.analogInputTarget.addEventListener(
      ANALOG_INPUT_EVENT,
      this.handleAnalogInput
    );

    this.unsubscribeState =
      this.sdk.events.on(
        "state-change",
        ({ current }) => {
          if (current !== "running") {
            this.clearJoystickInput();
          }
        }
      );

    window.addEventListener(
      "blur",
      this.clearJoystickInput
    );

    window.addEventListener(
      "resize",
      this.clearJoystickInput
    );

    document.addEventListener(
      "visibilitychange",
      this.handleVisibilityChange
    );

    this.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.cleanupJoystickControls,
      this
    );

    this.events.once(
      Phaser.Scenes.Events.DESTROY,
      this.cleanupJoystickControls,
      this
    );
  }

  private handleAnalogInput = (
    event: Event
  ): void => {
    if (!this.sdk.state.is("running")) {
      this.clearJoystickInput();

      return;
    }

    const input =
      (event as CustomEvent<AnalogInput>)
        .detail;

    if (
      !input ||
      !Number.isFinite(input.x) ||
      !Number.isFinite(input.y)
    ) {
      this.clearJoystickInput();

      return;
    }

    this.joystickDirection.set(
      Phaser.Math.Clamp(input.x, -1, 1),
      Phaser.Math.Clamp(input.y, -1, 1)
    );

    if (
      this.joystickDirection.lengthSq() > 1
    ) {
      this.joystickDirection.normalize();
    }
  };

  private clearJoystickInput = (): void => {
    this.joystickDirection.set(0, 0);
  };

  private handleVisibilityChange = (): void => {
    if (document.hidden) {
      this.clearJoystickInput();
    }
  };

  private cleanupJoystickControls(): void {
    this.clearJoystickInput();

    this.analogInputTarget?.removeEventListener(
      ANALOG_INPUT_EVENT,
      this.handleAnalogInput
    );

    this.analogInputTarget = null;

    this.unsubscribeState?.();

    this.unsubscribeState = null;

    window.removeEventListener(
      "blur",
      this.clearJoystickInput
    );

    window.removeEventListener(
      "resize",
      this.clearJoystickInput
    );

    document.removeEventListener(
      "visibilitychange",
      this.handleVisibilityChange
    );

    this.events.off(
      Phaser.Scenes.Events.SHUTDOWN,
      this.cleanupJoystickControls,
      this
    );

    this.events.off(
      Phaser.Scenes.Events.DESTROY,
      this.cleanupJoystickControls,
      this
    );
  }

  // =====================================
  // RESET GAME
  // =====================================

  public resetGame(): void {
    this.clearJoystickInput();

    this.moveDirection.set(0, 0);

    this.remainingTime =
      DEMO_CONFIG.duration;

    this.previousTimerValue = -1;

    this.player.setPosition(
      DEMO_CONFIG.width / 2,
      DEMO_CONFIG.height / 2
    );

    this.spawnCoin();

    this.updateTimerText();
  }

  // =====================================
  // GAME UPDATE LOOP
  // =====================================

  protected updateGame(
    _time: number,
    delta: number
  ): void {
    this.remainingTime = Math.max(
      0,
      DEMO_CONFIG.duration -
        this.sdk.duration / 1000
    );

    this.updateTimerText();

    if (this.remainingTime <= 0) {
      this.clearJoystickInput();

      this.finishGame();

      return;
    }

    const deltaSeconds =
      Math.min(delta, 100) / 1000;

    this.movePlayer(deltaSeconds);

    this.checkCoinCollision();
  }

  // =====================================
  // PLAYER MOVEMENT
  // =====================================

  private movePlayer(delta: number): void {
    let x = 0;

    let y = 0;

    // Desktop keyboard controls

    if (this.isActionPressed("left")) {
      x -= 1;
    }

    if (this.isActionPressed("right")) {
      x += 1;
    }

    if (this.isActionPressed("up")) {
      y -= 1;
    }

    if (this.isActionPressed("down")) {
      y += 1;
    }

    this.moveDirection.set(x, y);

    if (this.moveDirection.lengthSq() > 0) {
      // Prevent faster diagonal movement.
      this.moveDirection.normalize();
    } else {
      // Mobile analog joystick controls.
      this.moveDirection.copy(
        this.joystickDirection
      );
    }

    const movement =
      DEMO_CONFIG.playerSpeed * delta;

    const radius =
      DEMO_CONFIG.playerRadius;

    this.player.x = Phaser.Math.Clamp(
      this.player.x +
        this.moveDirection.x * movement,
      radius,
      DEMO_CONFIG.width - radius
    );

    this.player.y = Phaser.Math.Clamp(
      this.player.y +
        this.moveDirection.y * movement,
      radius,
      DEMO_CONFIG.height - radius
    );
  }

  // =====================================
  // COLLISION DETECTION
  // =====================================

  private checkCoinCollision(): void {
    const distance =
      Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.coin.x,
        this.coin.y
      );

    const collisionDistance =
      DEMO_CONFIG.playerRadius +
      DEMO_CONFIG.coinRadius;

    if (distance <= collisionDistance) {
      this.addScore(DEMO_CONFIG.coinScore);

      this.spawnCoin();
    }
  }

  // =====================================
  // COIN SPAWNING
  // =====================================

  private spawnCoin(): void {
    const margin = 30;

    let x = margin;

    let y = 70;

    for (
      let attempt = 0;
      attempt < 30;
      attempt++
    ) {
      x = Phaser.Math.Between(
        margin,
        DEMO_CONFIG.width - margin
      );

      y = Phaser.Math.Between(
        70,
        DEMO_CONFIG.height - margin
      );

      const distance =
        Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          x,
          y
        );

      if (distance > 80) {
        break;
      }
    }

    this.coin.setPosition(x, y);
  }

  // =====================================
  // GAME TIMER
  // =====================================

  private updateTimerText(): void {
    const seconds = Math.ceil(
      this.remainingTime
    );

    if (
      seconds === this.previousTimerValue
    ) {
      return;
    }

    this.previousTimerValue = seconds;

    this.timerText.setText(
      `TIME: ${seconds}`
    );

    this.timerText.setColor(
      seconds <= 5
        ? "#ef4444"
        : "#ffffff"
    );
  }
}
