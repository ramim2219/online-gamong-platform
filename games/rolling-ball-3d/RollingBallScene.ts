
import * as THREE from "three";

import {
  BaseThreeGameScene,
} from "@/engines/three";

import type {
  ThreeGameInput,
} from "@/engines/three";

import {
  ROLLING_BALL_CONFIG as CONFIG,
} from "./rolling-ball.constants";

export class RollingBallScene
  extends BaseThreeGameScene {

  private player!: THREE.Mesh;

  private coins: THREE.Mesh[] = [];

  private readonly direction =
    new THREE.Vector2();

  private readonly rotationAxis =
    new THREE.Vector3();

  private readonly cameraOffset =
    new THREE.Vector3(
      0,
      CONFIG.cameraHeight,
      CONFIG.cameraDistance
    );

  private remainingTime: number =
    CONFIG.duration;

  private elapsedTime: number = 0;

  private gameFinished = false;

  protected createGame(): void {
    this.coins = [];

    this.createLighting();

    this.createPlatform();

    this.createPlayer();

    this.createCoins();

    this.reset();
  }

  // ==========================================
  // LIGHTING
  // ==========================================

  private createLighting(): void {
    const ambient = new THREE.AmbientLight(
      CONFIG.colors.ambient,
      1.8
    );

    this.scene.add(ambient);

    const directional =
      new THREE.DirectionalLight(
        0xffffff,
        2.5
      );

    directional.position.set(
      5,
      10,
      5
    );

    this.scene.add(directional);
  }

  // ==========================================
  // PLATFORM
  // ==========================================

  private createPlatform(): void {
    const geometry =
      new THREE.BoxGeometry(
        CONFIG.platformWidth,
        0.5,
        CONFIG.platformDepth
      );

    const material =
      new THREE.MeshStandardMaterial({
        color: CONFIG.colors.platform,
        roughness: 0.75,
      });

    const platform = new THREE.Mesh(
      geometry,
      material
    );

    platform.position.y = -0.25;

    this.scene.add(platform);

    const grid = new THREE.GridHelper(
      CONFIG.platformWidth,
      18,
      CONFIG.colors.platformBorder,
      CONFIG.colors.platformBorder
    );

    grid.position.y = 0.01;

    this.scene.add(grid);
  }

  // ==========================================
  // PLAYER
  // ==========================================

  private createPlayer(): void {
    const geometry =
      new THREE.SphereGeometry(
        CONFIG.playerRadius,
        24,
        16
      );

    const material =
      new THREE.MeshStandardMaterial({
        color: CONFIG.colors.player,
        roughness: 0.35,
        metalness: 0.15,
      });

    this.player = new THREE.Mesh(
      geometry,
      material
    );

    this.player.position.set(
      0,
      CONFIG.playerRadius,
      0
    );

    this.scene.add(this.player);
  }

  // ==========================================
  // COINS
  // ==========================================

  private createCoins(): void {
    const geometry =
      new THREE.TorusGeometry(
        CONFIG.coinRadius,
        0.09,
        12,
        24
      );

    const material =
      new THREE.MeshStandardMaterial({
        color: CONFIG.colors.coin,
        metalness: 0.6,
        roughness: 0.25,
        emissive: CONFIG.colors.coin,
        emissiveIntensity: 0.12,
      });

    for (
      let i = 0;
      i < CONFIG.coinCount;
      i++
    ) {
      const coin = new THREE.Mesh(
        geometry,
        material
      );

      const angle =
        (i / CONFIG.coinCount) *
        Math.PI *
        2;

      const radius = 5;

      coin.position.set(
        Math.cos(angle) * radius,
        0.55,
        Math.sin(angle) * radius
      );

      this.scene.add(coin);

      this.coins.push(coin);
    }
  }

  // ==========================================
  // CAMERA
  // ==========================================

  private updateCamera(): void {
    this.camera.position.set(
      this.player.position.x +
        this.cameraOffset.x,

      this.player.position.y +
        this.cameraOffset.y,

      this.player.position.z +
        this.cameraOffset.z
    );

    this.camera.lookAt(
      this.player.position
    );
  }

  // ==========================================
  // GAME UPDATE LOOP
  // ==========================================

  public update(
    delta: number,
    input: ThreeGameInput
  ): void {
    if (this.gameFinished) return;

    if (
      !Number.isFinite(delta) ||
      delta <= 0
    ) {
      return;
    }

    const safeDelta = Math.min(
      delta,
      0.05
    );

    this.elapsedTime = this.sdk.duration / 1000;

    this.remainingTime = Math.max(
      0,
      CONFIG.duration - this.elapsedTime
    );
    if (this.remainingTime <= 0) {
      this.endGame();
      return;
    }

    this.movePlayer(
      safeDelta,
      input
    );

    this.updateCamera();

    this.checkBoundary();

    if (this.gameFinished) return;

    this.animateCoins(safeDelta);

    this.checkCoinCollision();
  }

  // ==========================================
  // PLAYER MOVEMENT
  // ==========================================

  private movePlayer(
    delta: number,
    input: ThreeGameInput
  ): void {
    const x = Number.isFinite(input.x)
      ? input.x
      : 0;

    const y = Number.isFinite(input.y)
      ? input.y
      : 0;

    this.direction.set(x, y);

    if (this.direction.lengthSq() > 1) {
      this.direction.normalize();
    }

    if (
      this.direction.lengthSq() < 0.0001
    ) {
      return;
    }

    const movement =
      CONFIG.playerSpeed * delta;

    const moveX =
      this.direction.x * movement;

    const moveZ =
      this.direction.y * movement;

    this.player.position.x += moveX;

    this.player.position.z += moveZ;

    // Roll the ball according to movement.
    this.rotationAxis.set(
      moveZ,
      0,
      -moveX
    ).normalize();

    const distance = Math.hypot(
      moveX,
      moveZ
    );

    const rotationAngle =
      distance / CONFIG.playerRadius;

    this.player.rotateOnWorldAxis(
      this.rotationAxis,
      rotationAngle
    );
  }

  // ==========================================
  // COIN ANIMATION
  // ==========================================

  private animateCoins(
    delta: number
  ): void {
    for (const coin of this.coins) {
      if (!coin.visible) continue;

      coin.rotation.y += delta * 2;

      coin.position.y =
        0.55 +
        Math.sin(
          this.elapsedTime * 3 +
          coin.position.x
        ) * 0.1;
    }
  }

  // ==========================================
  // COIN COLLISION
  // ==========================================

  private checkCoinCollision(): void {
    const collisionDistance =
      CONFIG.playerRadius +
      CONFIG.coinRadius +
      0.09;

    for (const coin of this.coins) {
      if (!coin.visible) continue;

      const dx =
        this.player.position.x -
        coin.position.x;

      const dz =
        this.player.position.z -
        coin.position.z;

      const distanceSquared =
        dx * dx + dz * dz;

      if (
        distanceSquared <=
        collisionDistance *
          collisionDistance
      ) {
        coin.visible = false;

        this.addScore(
          CONFIG.coinScore
        );
      }
    }

    const allCoinsCollected =
      this.coins.length > 0 &&
      this.coins.every(
        (coin) => !coin.visible
      );

    if (allCoinsCollected) {
      this.endGame();
    }
  }

  // ==========================================
  // PLATFORM BOUNDARY
  // ==========================================

  private checkBoundary(): void {
    const limitX =
      CONFIG.platformWidth / 2 -
      CONFIG.playerRadius;

    const limitZ =
      CONFIG.platformDepth / 2 -
      CONFIG.playerRadius;

    const outside =
      Math.abs(
        this.player.position.x
      ) > limitX ||
      Math.abs(
        this.player.position.z
      ) > limitZ;

    if (outside) {
      this.endGame();
    }
  }

  // ==========================================
  // GAME OVER
  // ==========================================

  private endGame(): void {
    if (this.gameFinished) return;

    this.gameFinished = true;

    this.finishGame();
  }

  // ==========================================
  // RESET GAME
  // ==========================================

  public reset(): void {
    this.remainingTime = CONFIG.duration;

    this.elapsedTime = 0;

    this.gameFinished = false;

    this.direction.set(0, 0);

    this.player.position.set(
      0,
      CONFIG.playerRadius,
      0
    );

    this.player.rotation.set(
      0,
      0,
      0
    );

    for (const coin of this.coins) {
      coin.visible = true;

      coin.position.y = 0.55;

      coin.rotation.set(
        0,
        0,
        0
      );
    }

    this.updateCamera();
  }

  // ==========================================
  // RESIZE
  // ==========================================

  public resize(): void {
    this.updateCamera();
  }

  // ==========================================
  // CLEANUP
  // ==========================================

  protected destroyGame(): void {
    this.coins = [];

    this.direction.set(0, 0);

    this.gameFinished = true;
  }
}
