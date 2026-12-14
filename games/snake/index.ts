import type { GameSDK, IGame } from "@/core/game-sdk";
import {
  SnakeModel, SIZE, DIRECTION_VECTORS,
  type Direction, type FoodKind, type HazardKind, type Cell,
} from "./model";

const ROOT = "/games/snake/";
const IMAGE_PATHS = [
  "backgrounds/gameplay-background.webp",
  "backgrounds/cyber-forest-background.webp",
  "backgrounds/crystal-jungle-background.webp",
  "backgrounds/solar-jungle-background.webp",
  "backgrounds/infinity-jungle-background.webp",
  "characters/snake-head.png",
  "characters/snake-body.png",
  "characters/snake-tail.png",
  "collectibles/apple-red.png",
  "collectibles/apple-golden.png",
  "collectibles/ice-crystal.png",
  "collectibles/cyber-shield.png",
  "collectibles/shrink-potion.png",
  "collectibles/double-energy.png",
  "obstacles/jungle-rock.png",
  "obstacles/cyber-vine.png",
  "obstacles/energy-barrier.png",
  "obstacles/mystery-portal.png",
  ...Array.from({ length: 10 }, (_, i) => `ui/digits/digit_${i}.png`),
] as const;
const SOUND_FILES = [
  "ui-click", "game-start", "countdown-tick", "apple-eat",
  "golden-apple", "ice-crystal", "cyber-shield", "shrink-potion",
  "double-score", "combo-streak", "level-up", "obstacle-warning",
  "teleport", "collision", "game-over", "snake-evolution", "pause", "resume",
] as const;
const FOOD_IMAGE: Record<FoodKind, number> = {
  red: 8, golden: 9, ice: 10, shield: 11, shrink: 12, double: 13,
};
const HAZARD_IMAGE: Record<HazardKind, number> = {
  rock: 14, vine: 15, barrier: 16,
};

function loadImage(path: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Cannot load Snake asset: ${path}`));
    image.src = ROOT + path;
  });
}

class SnakeGame implements IGame {
  private model = new SnakeModel();
  private sdk!: GameSDK;
  private canvas!: HTMLCanvasElement;
  private ctx!: CanvasRenderingContext2D;
  private host!: HTMLElement;
  private hud!: HTMLDivElement;
  private stageBanner!: HTMLImageElement;
  private pauseButton!: HTMLButtonElement;
  private images: HTMLImageElement[] = [];
  private frame = 0;
  private last = 0;
  private accumulator = 0;
  private countdown = 3000;
  private observer?: ResizeObserver;
  private off?: () => void;
  private pointer: { x: number; y: number; id: number } | null = null;
  private lastWallWarning = -1;
  private lastBarrierWarning = -1;
  private disposed = false;
  private hudKey = "";
  private keys = new Set<string>();

  async initialize(container: HTMLElement, sdk: GameSDK, signal: AbortSignal) {
    this.sdk = sdk;
    this.host = container;
    this.images = await Promise.all(IMAGE_PATHS.map(loadImage));
    if (signal.aborted || this.disposed) return;

    for (const sound of SOUND_FILES) {
      sdk.audio.registerSound(sound, `${ROOT}audio/sfx/${sound}.wav`, sound === "ui-click" ? 0.55 : 0.8);
    }

    this.canvas = document.createElement("canvas");
    this.canvas.setAttribute("aria-label", "Neon Cyber Jungle Snake game board");
    this.canvas.style.cssText = "display:block;touch-action:none;max-width:100%;max-height:100%;border-radius:14px;";
    const ctx = this.canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    this.ctx = ctx;

    this.stageBanner = document.createElement("img");
    this.stageBanner.alt = "Current jungle stage";
    this.stageBanner.style.cssText = "width:min(100%,720px);max-height:46px;object-fit:contain;display:block;";
    this.hud = document.createElement("div");
    this.hud.style.cssText = "position:relative;width:min(100%,720px);min-height:38px;box-sizing:border-box;color:#eafff4;font:700 12px system-ui;text-align:center;padding:10px 58px 8px 8px;border:1px solid #27f5a566;border-radius:12px;background:linear-gradient(90deg,#041c22ee,#062b31ee);text-shadow:0 0 8px #00eaff;letter-spacing:.02em;";
    this.pauseButton = document.createElement("button");
    this.pauseButton.type = "button";
    this.pauseButton.setAttribute("aria-label", "Pause game");
    this.pauseButton.style.cssText = "position:absolute;right:3px;top:2px;width:38px;height:38px;border:0;background:transparent url(/games/snake/ui/buttons/pause.png) center/contain no-repeat;cursor:pointer;";
    this.pauseButton.addEventListener("click", () => { this.sound("ui-click"); this.sdk.togglePause(); });
    container.append(this.stageBanner, this.hud, this.canvas);
    container.style.display = "flex";
    container.style.flexDirection = "column";
    container.style.alignItems = "center";
    container.style.justifyContent = "center";
    container.style.gap = "6px";

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(container);
    this.canvas.addEventListener("pointerdown", this.down);
    this.canvas.addEventListener("pointermove", this.move);
    this.canvas.addEventListener("pointerup", this.up);
    this.canvas.addEventListener("pointercancel", this.up);
    this.off = sdk.events.on("input-down", action => {
      if (["up", "down", "left", "right"].includes(String(action))) {
        this.model.turn(action as Direction);
      }
    });
    container.addEventListener("keydown", this.key);
    container.addEventListener("keyup", this.keyUp);
    this.resize();
  }

  private sound(name: typeof SOUND_FILES[number]) {
    void this.sdk.audio.playSound(name);
  }

  private key = (event: KeyboardEvent) => {
    if (event.target !== this.host || this.disposed) return;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
    if (event.code === "Space" || event.code === "Escape") {
      if (!event.repeat) this.sdk.togglePause();
      return;
    }
    if (event.code === "KeyR" && !event.repeat && this.sdk.state.is("running") && window.confirm("Restart this run?")) {
      this.sdk.restart();
      return;
    }
    this.keys.add(event.code);
    this.applyKeyboardDirection();
  };

  private keyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.code);
    this.applyKeyboardDirection();
  };

  private applyKeyboardDirection() {
    const up = this.keys.has("ArrowUp") || this.keys.has("KeyW");
    const down = this.keys.has("ArrowDown") || this.keys.has("KeyS");
    const left = this.keys.has("ArrowLeft") || this.keys.has("KeyA");
    const right = this.keys.has("ArrowRight") || this.keys.has("KeyD");
    if (up && left) this.model.turn("up-left");
    else if (up && right) this.model.turn("up-right");
    else if (down && left) this.model.turn("down-left");
    else if (down && right) this.model.turn("down-right");
    else if (up) this.model.turn("up");
    else if (down) this.model.turn("down");
    else if (left) this.model.turn("left");
    else if (right) this.model.turn("right");
  }

  private down = (event: PointerEvent) => {
    this.pointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
    this.canvas.setPointerCapture(event.pointerId);
  };

  private move = (event: PointerEvent) => {
    const pointer = this.pointer;
    if (!pointer || pointer.id !== event.pointerId || !this.sdk.state.is("running")) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    if (Math.hypot(dx, dy) < 16) return;
    const angle = Math.atan2(dy, dx);
    const octant = Math.round(angle / (Math.PI / 4));
    const directions: Direction[] = ["right", "down-right", "down", "down-left", "left", "up-left", "up", "up-right"];
    this.model.turn(directions[(octant + 8) % 8]);
    this.pointer = { x: event.clientX, y: event.clientY, id: event.pointerId };
  };

  private up = () => { this.pointer = null; };

  private resize() {
    if (this.disposed || !this.canvas) return;
    const size = Math.max(1, Math.min(this.host.clientWidth, this.host.clientHeight - 88));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.style.width = `${size}px`;
    this.canvas.style.height = `${size}px`;
    this.canvas.width = Math.round(size * dpr);
    this.canvas.height = Math.round(size * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.draw(this.accumulator / this.model.interval);
  }

  private interpolatedBody(alpha: number): Cell[] {
    const current = this.model.body;
    const previous = this.model.previousBody;
    return current.map((cell, index) => {
      const from = previous[index] ?? previous[previous.length - 1] ?? cell;
      let dx = cell.x - from.x, dy = cell.y - from.y;
      if (Math.abs(dx) > SIZE / 2) dx -= Math.sign(dx) * SIZE;
      if (Math.abs(dy) > SIZE / 2) dy -= Math.sign(dy) * SIZE;

      const segmentAlpha = Math.hypot(dx, dy) > Math.SQRT2 + .001 ? 1 : Math.max(0, Math.min(1, alpha));
      return {
        x: ((from.x + dx * segmentAlpha) % SIZE + SIZE) % SIZE,
        y: ((from.y + dy * segmentAlpha) % SIZE + SIZE) % SIZE,
      };
    });
  }

  private drawSprite(index: number, x: number, y: number, size: number, angle = 0) {
    const image = this.images[index];
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(image, -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  private directionAngle(direction: Direction) {
    const v = DIRECTION_VECTORS[direction];
    return Math.atan2(v.y, v.x) + Math.PI / 2;
  }

  private draw(alpha: number) {
    if (!this.ctx || !this.canvas) return;
    const ctx = this.ctx;
    const cssSize = this.canvas.width / Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.min(this.canvas.clientWidth || cssSize, this.canvas.clientHeight || cssSize);
    const cell = size / SIZE;
    const model = this.model;
    ctx.clearRect(0, 0, size, size);

    const bg = this.images[model.stage];
    ctx.drawImage(bg, 0, 0, size, size);
    ctx.fillStyle = "rgba(1,14,22,.14)";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(150,255,220,.10)";
    ctx.lineWidth = 0.65;
    for (let i = 1; i < SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * cell, 0); ctx.lineTo(i * cell, size); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * cell); ctx.lineTo(size, i * cell); ctx.stroke();
    }

    for (const hazard of model.obstacles) {
      if (hazard.kind === "barrier" && !hazard.active) continue;
      const x = (hazard.x + 0.5) * cell, y = (hazard.y + 0.5) * cell;
      this.drawSprite(HAZARD_IMAGE[hazard.kind], x, y, cell * 1.04);
      if (hazard.kind === "barrier" || hazard.warning) {
        ctx.strokeStyle = hazard.warning ? "rgba(255,205,70,.95)" : "rgba(255,70,80,.8)";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, cell * .43, 0, Math.PI * 2); ctx.stroke();
      }
    }

    if (model.portalPair) {
      for (const p of model.portalPair) this.drawSprite(17, (p.x + .5) * cell, (p.y + .5) * cell, cell * 1.25);
    }

    this.drawSprite(FOOD_IMAGE[model.foodKind], (model.food.x + .5) * cell, (model.food.y + .5) * cell, cell * .95);
    for (const food of model.bonusFood) {
      this.drawSprite(FOOD_IMAGE[food.kind], (food.x + .5) * cell, (food.y + .5) * cell, cell * .95);
    }

    // Draw only one original sprite per segment, from tail to head.
    // No extra connector sprites, tint, or synthetic color stroke.
    const body = this.interpolatedBody(alpha);
    const delta = (v: number) => v > SIZE / 2 ? v - SIZE : v < -SIZE / 2 ? v + SIZE : v;
    const sprite = (index: number, x: number, y: number, scale: number, angle: number) => {
      for (const ox of [-SIZE, 0, SIZE]) for (const oy of [-SIZE, 0, SIZE]) {
        const px = (x + ox + .5) * cell, py = (y + oy + .5) * cell;
        if (px < -cell || py < -cell || px > size + cell || py > size + cell) continue;
        this.drawSprite(index, px, py, cell * scale, angle);
      }
    };
    for (let i = body.length - 1; i >= 0; i--) {
      const p = body[i], ahead = body[i - 1], behind = body[i + 1];
      const dx = ahead ? delta(ahead.x - p.x) : behind ? delta(p.x - behind.x) : 0;
      const dy = ahead ? delta(ahead.y - p.y) : behind ? delta(p.y - behind.y) : 0;
      const angle = i === 0 || Math.hypot(dx, dy) < .001
        ? this.directionAngle(model.direction) : Math.atan2(dy, dx) + Math.PI / 2;
      sprite(i === 0 ? 5 : i === body.length - 1 ? 7 : 6, p.x, p.y, 1.18, angle);
    }

    const stageFiles = ["emerald_jungle", "cyber_forest", "crystal_jungle", "solar_jungle", "infinity_jungle"];
    const stageSrc = `${ROOT}ui/stage-banners/${stageFiles[model.stage]}.png`;
    if (this.stageBanner && !this.stageBanner.src.endsWith(stageSrc)) this.stageBanner.src = stageSrc;
    const effect = model.shieldCharges ? "SHIELD READY" :
      model.elapsed < model.iceUntil ? "ICE SLOW" :
      model.elapsed < model.doubleUntil ? "DOUBLE SCORE" : model.eventName;
    const hudKey = `${model.score}/${this.sdk.score.highScore}/${model.level}/${model.body.length}/${effect}`;
    if (this.hudKey !== hudKey) {
      this.hudKey = hudKey;
      const stat = (label: string, value: number) => {
        const item = document.createElement("span");
        item.style.cssText = "display:inline-flex;align-items:center;gap:2px;margin:0 5px;";
        item.setAttribute("aria-label", `${label}: ${value}`);
        const title = document.createElement("img");
        title.src = `${ROOT}ui/hud/labels/${label}_label.png`;
        title.alt = label;
        title.style.cssText = "height:16px;width:auto;max-width:62px;object-fit:contain;";
        item.append(title);
        for (const digit of String(value)) {
          const img = document.createElement("img");
          img.src = `${ROOT}ui/digits/digit_${digit}.png`;
          img.alt = digit;
          img.style.cssText = "height:20px;width:auto;object-fit:contain;";
          item.append(img);
        }
        return item;
      };
      this.hud.replaceChildren(stat("score", model.score), stat("best_score", this.sdk.score.highScore), stat("level", model.level));
      if (effect) this.hud.append(document.createTextNode(` ${effect}`));
      this.hud.append(this.pauseButton);
    }

    if (this.countdown > 0) {
      ctx.fillStyle = "rgba(0,8,15,.62)";
      ctx.fillRect(0, 0, size, size);
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = "#fff"; ctx.shadowColor = "#00f6ff"; ctx.shadowBlur = 24;
      ctx.font = `900 ${size / 4.5}px system-ui`;
      const digit = this.images[18 + Math.ceil(this.countdown / 1000)];
      const h = size / 3;
      const w = h * digit.naturalWidth / digit.naturalHeight;
      ctx.drawImage(digit, (size-w)/2, (size-h)/2, w, h);
      ctx.shadowBlur = 0;
    }
  }

  private loop = (now: number) => {
    if (this.disposed || !this.sdk.state.is("running")) return;
    try {
      const dt = this.last ? Math.min(100, now - this.last) : 0;
      this.last = now;
      if (this.countdown > 0) {
        const before = Math.ceil(this.countdown / 1000);
        this.countdown = Math.max(0, this.countdown - dt);
        if (Math.ceil(this.countdown / 1000) !== before) this.sound("countdown-tick");
        if (this.countdown === 0) this.sound("game-start");
      } else {
        this.model.elapsed += dt;
        this.accumulator += dt;
        while (this.accumulator >= this.model.interval) {
          this.accumulator -= this.model.interval;
          const previousLevel = this.model.level;
          const previousLength = this.model.body.length;
          const previousCombo = this.model.combo;
          const previousHead = { ...this.model.body[0] };
          const points = this.model.tick();
          if (points) {
            this.sdk.score.add(points);
            this.sound("apple-eat");
          }
          if (this.model.level > previousLevel) this.sound("level-up");
          if (this.model.combo > previousCombo && this.model.combo >= 5 && this.model.combo % 3 === 2) this.sound("combo-streak");
          if (this.model.body.length < previousLength && this.model.evolutions) this.sound("snake-evolution");
          const newHead = this.model.body[0];
          if (newHead && (Math.abs(newHead.x - previousHead.x) > 1 || Math.abs(newHead.y - previousHead.y) > 1)) this.sound("teleport");
          if (this.model.level >= 5 && this.model.wallAt !== Infinity && this.model.elapsed < this.model.wallAt) {
            const seconds = Math.ceil((this.model.wallAt - this.model.elapsed) / 1000);
            if (seconds >= 1 && seconds <= 3 && seconds !== this.lastWallWarning) {
              this.sound("obstacle-warning");
              this.lastWallWarning = seconds;
            }
          }
          if (this.model.obstacles.some(obstacle => obstacle.warning)) {
            const cycle = Math.floor(this.model.elapsed / 6000);
            if (cycle !== this.lastBarrierWarning) {
              this.sound("obstacle-warning");
              this.lastBarrierWarning = cycle;
            }
          }
          if (this.model.dead) {
            this.sound("collision");
            this.sound("game-over");
            this.draw(1);
            this.sdk.gameOver();
            return;
          }
        }
      }
      this.draw(this.model.interval ? this.accumulator / this.model.interval : 0);
      this.frame = requestAnimationFrame(this.loop);
    } catch (error) {
      this.sdk.reportError(error);
    }
  };

  start() { this.restart(); }
  pause() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.pointer = null;
    this.keys.clear();
    this.model.queue = [];
    this.sound("pause");
  }
  resume() {
    this.pause();
    this.sound("resume");
    this.countdown = 1000;
    this.last = 0;
    this.frame = requestAnimationFrame(this.loop);
  }
  restart() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.model = new SnakeModel();
    this.lastWallWarning = -1;
    this.lastBarrierWarning = -1;
    this.accumulator = 0;
    this.last = 0;
    this.countdown = 3000;
    this.draw(0);
    this.frame = requestAnimationFrame(this.loop);
  }
  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.observer?.disconnect();
    this.off?.();
    this.host?.removeEventListener("keydown", this.key);
    this.host?.removeEventListener("keyup", this.keyUp);
    this.canvas?.remove();
    this.hud?.remove();
    this.stageBanner?.remove();
    if (this.host) {
      this.host.style.display = "";
      this.host.style.flexDirection = "";
      this.host.style.alignItems = "";
      this.host.style.justifyContent = "";
      this.host.style.gap = "";
    }
  }
}
export const createSnakeGame = (): IGame => new SnakeGame();
