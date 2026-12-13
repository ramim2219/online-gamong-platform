
import type {
  ThreeGameContext,
  ThreeGameInput,
  ThreeGameScene as IThreeGameScene,
} from "../types/three-game.types";

export abstract class BaseThreeGameScene
  implements IThreeGameScene
{
  protected context!: ThreeGameContext;

  protected initialized = false;

  public create(context: ThreeGameContext): void {
    if (this.initialized) {
      throw new Error(
        "Three.js scene is already initialized."
      );
    }

    this.context = context;

    this.initialized = true;

    try {
      this.createGame();
    } catch (error) {
      try {
        this.destroy();
      } catch (cleanupError) {
        console.error(
          "Scene cleanup failed:",
          cleanupError
        );
      }

      throw error;
    }
  }

  protected abstract createGame(): void;

  public abstract update(
    delta: number,
    input: ThreeGameInput
  ): void;

  public resize(
    _width: number,
    _height: number
  ): void {
    // Override when required.
    void _width;
    void _height;
  }

  public abstract reset(): void;

  protected get scene() {
    return this.context.scene;
  }

  protected get camera() {
    return this.context.camera;
  }

  protected get renderer() {
    return this.context.renderer;
  }

  protected get sdk() {
    return this.context.sdk;
  }

  protected addScore(points: number): void {
    if (!this.sdk.state.is("running")) {
      return;
    }

    this.sdk.score.add(points);
  }

  protected finishGame(): void {
    if (!this.sdk.state.is("running")) {
      return;
    }

    this.sdk.gameOver();
  }

  public destroy(): void {
    if (!this.initialized) return;

    try {
      this.destroyGame();
    } finally {
      this.initialized = false;
    }
  }

  protected abstract destroyGame(): void;
}
