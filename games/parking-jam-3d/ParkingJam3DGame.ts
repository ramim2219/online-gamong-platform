import type { IGame, GameSDK } from "@/core/game-sdk";
import {
  GRID_SIZE, canMoveVehicle, cloneParkingState, createParkingLevel, getStars,
  isLevelComplete, moveVehicle, type ParkingLevel, type ParkingState, type Vehicle,
} from "./model";

const BASE = "/games/parking-jam-3d";
const MAX_LEVEL = 30;
const COLORS = ["red", "yellow", "blue", "green", "purple", "cyan", "orange", "white"] as const;
type Screen = "menu" | "playing" | "levels" | "settings" | "complete" | "failed";
interface Snapshot { state: ParkingState; }

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className?: string, text?: string): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}
function img(src: string, alt = ""): HTMLImageElement {
  const image = node("img");
  image.src = src;
  image.alt = alt;
  image.draggable = false;
  return image;
}
function button(label: string, className = "pj-action"): HTMLButtonElement {
  const el = node("button", className, label);
  el.type = "button";
  return el;
}

export class ParkingJam3DGame implements IGame {
  private sdk: GameSDK | null = null;
  private host: HTMLElement | null = null;
  private root: HTMLElement | null = null;
  private board: HTMLElement | null = null;
  private hud: HTMLElement | null = null;
  private screen: Screen = "menu";
  private level = 1;
  private levelData: ParkingLevel = createParkingLevel(1);
  private state: ParkingState = { vehicles: [], moves: 0, exited: 0 };
  private history: Snapshot[] = [];
  private selected: string | null = null;
  private drag: { id: string; startX: number; startY: number; lastDelta: number; cell: number } | null = null;
  private unlocked = 1;
  private coins = 0;
  private destroyed = false;
  private abortSignal: AbortSignal | null = null;

  async initialize(container: HTMLElement, sdk: GameSDK, signal: AbortSignal): Promise<void> {
    if (signal.aborted) return;
    this.host = container;
    this.sdk = sdk;
    this.abortSignal = signal;
    this.unlocked = Math.min(MAX_LEVEL, this.readNumber("pj-unlocked", 1));
    this.coins = this.readNumber("pj-coins", 0);
    this.levelData = createParkingLevel(this.level);
    this.state = { vehicles: this.levelData.vehicles.map((v) => ({ ...v })), moves: 0, exited: 0 };
    this.root = node("section", "parking-jam");
    this.root.setAttribute("aria-label", "Parking Jam 3D");
    container.replaceChildren(this.root);
    this.root.addEventListener("click", this.onClick);
    this.root.addEventListener("pointerdown", this.onPointerDown);
    this.root.addEventListener("pointermove", this.onPointerMove);
    this.root.addEventListener("pointerup", this.onPointerUp);
    this.root.addEventListener("pointercancel", this.onPointerUp);
    signal.addEventListener("abort", this.destroy, { once: true });
    this.render();
  }

  start(): void { if (!this.destroyed) this.render(); }
  pause(): void { if (this.screen === "playing") { this.screen = "settings"; this.render(); } }
  resume(): void { if (!this.destroyed && this.screen === "settings") { this.screen = "playing"; this.render(); } }
  restart(): void { if (!this.destroyed) this.loadLevel(this.level); }

  destroy = (): void => {
    if (this.destroyed) return;
    this.destroyed = true;
    this.root?.removeEventListener("click", this.onClick);
    this.root?.removeEventListener("pointerdown", this.onPointerDown);
    this.root?.removeEventListener("pointermove", this.onPointerMove);
    this.root?.removeEventListener("pointerup", this.onPointerUp);
    this.root?.removeEventListener("pointercancel", this.onPointerUp);
    this.abortSignal?.removeEventListener("abort", this.destroy);
    this.root?.remove();
    this.root = null; this.board = null; this.hud = null; this.host = null; this.sdk = null;
  };

  private readNumber(key: string, fallback: number): number {
    try { const value = Number(localStorage.getItem(key)); return Number.isFinite(value) && value > 0 ? value : fallback; }
    catch { return fallback; }
  }
  private saveProgress(): void {
    try {
      localStorage.setItem("pj-unlocked", String(this.unlocked));
      localStorage.setItem("pj-coins", String(this.coins));
    } catch { /* storage may be unavailable */ }
  }
  private loadLevel(level: number): void {
    if (this.sdk?.state.is("paused")) this.sdk.resume();
    this.level = Math.max(1, Math.min(MAX_LEVEL, this.unlocked, level));
    this.levelData = createParkingLevel(this.level);
    this.state = { vehicles: this.levelData.vehicles.map((v) => ({ ...v })), moves: 0, exited: 0 };
    this.history = []; this.selected = null; this.screen = "playing";
    this.render();
  }
  private saveSnapshot(): void { this.history.push({ state: cloneParkingState(this.state) }); }
  private doMove(id: string, delta: number): boolean {
    const next = moveVehicle(this.state, this.levelData.obstacles, id, delta);
    if (!next) return false;
    this.saveSnapshot();
    this.state = next;
    this.selected = null;
    this.sdk?.score.add(5);
    if (isLevelComplete(this.state)) this.completeLevel();
    else if (this.state.moves >= this.levelData.moveLimit) this.screen = "failed";
    this.render();
    return true;
  }
  private completeLevel(): void {
    const stars = getStars(this.state.moves, this.levelData.optimalMoves, this.levelData.moveLimit);
    const reward = stars * 25 + this.level * 5;
    this.coins += reward;
    this.unlocked = Math.min(MAX_LEVEL, Math.max(this.unlocked, this.level + 1));
    this.saveProgress();
    this.sdk?.score.add(100 + reward);
    this.screen = "complete";
  }
  private undo(): void {
    const previous = this.history.pop();
    if (!previous) return;
    this.state = cloneParkingState(previous.state);
    this.screen = "playing"; this.selected = null; this.render();
  }
  private hint(): void {
    const candidate = this.state.vehicles.find((vehicle) =>
      [-1, 1].some((direction) =>
        Array.from({ length: GRID_SIZE + vehicle.length }, (_, index) => (index + 1) * direction)
          .some((distance) => canMoveVehicle(this.state.vehicles, this.levelData.obstacles, vehicle.id, distance))
      )
    );
    if (!candidate) return;
    this.selected = candidate.id;
    this.render();
    const el = this.board?.querySelector(`[data-car="${candidate.id}"]`);
    el?.classList.add("pj-car-hint");
    window.setTimeout(() => el?.classList.remove("pj-car-hint"), 1300);
  }

  private onClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const action = target.closest<HTMLElement>("[data-action]")?.dataset.action;
    if (!action) return;
    switch (action) {
      case "play":
        if (this.sdk?.state.is("paused")) this.sdk.resume();
        this.loadLevel(this.unlocked);
        break;
      case "levels": this.screen = "levels"; this.render(); break;
      case "settings": this.screen = "settings"; this.render(); break;
      case "back": this.screen = "menu"; this.render(); break;
      case "resume":
        this.screen = "playing";
        this.sdk?.resume();
        this.render();
        break;
      case "home": this.screen = "menu"; this.render(); break;
      case "retry": this.loadLevel(this.level); break;
      case "next": this.loadLevel(this.level + 1); break;
      case "undo": this.undo(); break;
      case "hint": this.hint(); break;
      case "pause": this.sdk?.pause(); this.screen = "settings"; this.render(); break;
      default:
        if (action.startsWith("level-")) this.loadLevel(Number(action.slice(6)));
    }
  };

  private onPointerDown = (event: PointerEvent): void => {
    if (this.screen !== "playing" || !(event.target instanceof Element)) return;
    const car = event.target.closest<HTMLElement>("[data-car]");
    if (!car || !this.board) return;
    const id = car.dataset.car;
    const vehicle = this.state.vehicles.find((v) => v.id === id);
    if (!vehicle) return;
    const rect = this.board.getBoundingClientRect();
    const cell = rect.width / GRID_SIZE;
    this.drag = { id: vehicle.id, startX: event.clientX, startY: event.clientY, lastDelta: 0, cell };
    this.selected = vehicle.id;
    car.setPointerCapture?.(event.pointerId);
    car.classList.add("is-selected");
  };
  private onPointerMove = (event: PointerEvent): void => {
    const drag = this.drag;
    if (!drag || this.screen !== "playing") return;
    const vehicle = this.state.vehicles.find((v) => v.id === drag.id);
    if (!vehicle) return;
    event.preventDefault();
    const raw = vehicle.orientation === "horizontal"
      ? (event.clientX - drag.startX) / drag.cell
      : (event.clientY - drag.startY) / drag.cell;
    const requestedDelta = Math.round(raw);
    if (requestedDelta === drag.lastDelta) return;

    // Validate the complete drag distance against the original board state.
    // Checking only the incremental pointer movement can accidentally preview
    // a car through a blocker when the pointer moves several cells at once.
    const direction = Math.sign(requestedDelta);
    let legalDelta = requestedDelta;
    while (
      legalDelta !== 0 &&
      !canMoveVehicle(
        this.state.vehicles,
        this.levelData.obstacles,
        vehicle.id,
        legalDelta,
      )
    ) {
      legalDelta -= direction;
    }

    drag.lastDelta = legalDelta;
    const car = this.board?.querySelector<HTMLElement>(`[data-car="${vehicle.id}"]`);
    if (car) {
      car.style.transform = vehicle.orientation === "horizontal"
        ? `translateX(${legalDelta * 100 / GRID_SIZE}cqw)`
        : `translateY(${legalDelta * 100 / GRID_SIZE}cqw)`;
    }
  };
  private onPointerUp = (): void => {
    if (!this.drag) return;
    const { id, lastDelta } = this.drag;
    this.drag = null;
    if (lastDelta !== 0) this.doMove(id, lastDelta);
    else this.render();
  };

  private textAction(action: string, label: string): HTMLButtonElement {
    const el = button(label, "pj-text-action");
    el.dataset.action = action;
    return el;
  }

  private iconAction(action: string, file: string, label: string): HTMLButtonElement {
    const el = button("", "pj-icon-action");
    el.dataset.action = action;
    el.setAttribute("aria-label", label);
    el.title = label;
    el.append(img(`${BASE}/ui/icons/${file}.png`, label));
    return el;
  }

  private imageAction(action: string, file: string, label: string): HTMLButtonElement {
    const el = button("", "pj-image-action");
    el.dataset.action = action;
    el.setAttribute("aria-label", label);
    el.append(img(`${BASE}/ui/buttons/${file}.png`, label));
    return el;
  }
  private render(): void {
    if (!this.root) return;
    this.root.replaceChildren();
    this.root.dataset.screen = this.screen;
    if (this.screen === "menu") this.renderMenu();
    else if (this.screen === "levels") this.renderLevels();
    else if (this.screen === "settings") this.renderSettings();
    else if (this.screen === "complete") this.renderComplete();
    else if (this.screen === "failed") this.renderFailed();
    else this.renderGame();
  }
  private renderMenu(): void {
    const panel = node("div", "pj-menu");
    panel.append(node("div", "pj-logo", "PARKING JAM"), node("div", "pj-subtitle", "3D TRAFFIC PUZZLE"));
    const carShowcase = node("div", "pj-menu-cars");
    ["red", "blue", "yellow", "green"].forEach((color) => carShowcase.append(img(`${BASE}/cars/top_view/car_${color}_top.png`, `${color} car`)));
    panel.append(carShowcase);
    const actions = node("div", "pj-menu-actions");
    actions.append(this.imageAction("play", "button_play", "Play"), this.imageAction("levels", "button_levels", "Levels"), this.imageAction("settings", "button_settings", "Settings"));
    panel.append(actions, node("div", "pj-coins", `COINS  ${this.coins}`));
    this.root?.append(panel);
  }
  private renderLevels(): void {
    const panel = node("div", "pj-overlay-panel");
    panel.append(node("h2", "", "SELECT LEVEL"), node("p", "pj-muted", `Unlocked: ${this.unlocked} / 30`));
    const grid = node("div", "pj-level-grid");
    for (let i = 1; i <= 30; i++) {
      const b = button(String(i), "pj-level-button");
      b.dataset.action = `level-${i}`;
      b.disabled = i > this.unlocked;
      if (i === this.level) b.classList.add("is-current");
      grid.append(b);
    }
    panel.append(grid, this.imageAction("back", "button_home", "Home"));
    this.root?.append(panel);
  }
  private renderSettings(): void {
    const panel = node("div", "pj-overlay-panel");
    panel.append(node("h2", "", "PAUSED"));
    const actions = node("div", "pj-menu-actions");
    actions.append(this.imageAction("resume", "button_play", "Resume"), this.imageAction("home", "button_home", "Home"));
    panel.append(node("p", "pj-muted", "Sound effects and background music are not included in the supplied asset pack."), actions);
    this.root?.append(panel);
  }
  private renderComplete(): void {
    const stars = getStars(this.state.moves, this.levelData.optimalMoves, this.levelData.moveLimit);
    const panel = node("div", "pj-overlay-panel pj-result");
    panel.append(node("h2", "", this.level === MAX_LEVEL ? "CAMPAIGN COMPLETE!" : "LEVEL COMPLETE!"), node("div", "pj-stars", "★".repeat(stars) + "☆".repeat(3 - stars)));
    panel.append(node("p", "", `All vehicles escaped in ${this.state.moves} moves.`), node("p", "pj-reward", `+${stars * 25 + this.level * 5} COINS`));
    const actions = node("div", "pj-menu-actions");
    if (this.level < MAX_LEVEL) {
      actions.append(this.imageAction("next", "button_next", "Next Level"));
    } else {
      panel.append(node("p", "pj-reward", "CAMPAIGN COMPLETE!"));
    }
    actions.append(this.imageAction("home", "button_home", "Home"));
    panel.append(actions); this.root?.append(panel);
  }
  private renderFailed(): void {
    const panel = node("div", "pj-overlay-panel pj-result");
    panel.append(node("h2", "", "MOVE LIMIT REACHED"), node("p", "", "Try a different order. Every vehicle must reach an exit."));
    const actions = node("div", "pj-menu-actions");
    actions.append(this.imageAction("retry", "button_retry", "Retry"), this.imageAction("home", "button_home", "Home"));
    panel.append(actions); this.root?.append(panel);
  }
  private renderGame(): void {
    const wrap = node("div", "pj-game-layout");
    const top = node("header", "pj-game-top");
    const title = node("div", "pj-game-title", "PARKING JAM 3D");
    const stats = node("div", "pj-hud");
    stats.append(this.stat("LEVEL", String(this.level)), this.stat("CARS LEFT", String(this.state.vehicles.length)), this.stat("MOVES", `${this.state.moves}/${this.levelData.moveLimit}`), this.stat("COINS", String(this.coins)));
    top.append(title, stats);
    const toolbar = node("div", "pj-toolbar");
    toolbar.append(
      this.iconAction("undo", "icon_back", "Undo"),
      this.textAction("hint", "HINT"),
      this.iconAction("pause", "icon_pause", "Pause"),
    );
    const boardWrap = node("div", "pj-board-wrap");
    const board = node("div", "pj-board");
    board.style.setProperty("--grid", String(GRID_SIZE));
    this.board = board;
    for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
      const tile = node("div", "pj-grid-cell");
      tile.dataset.cell = String(i);
      board.append(tile);
    }
    this.levelData.obstacles.forEach((obstacle) => {
      const tile = node("div", `pj-obstacle pj-obstacle-${obstacle.kind}`);
      tile.style.gridColumn = String(obstacle.x + 1);
      tile.style.gridRow = String(obstacle.y + 1);
      const files: Record<string, string> = { cone: "traffic_cone", barrier: "striped_barrier", concrete: "concrete_barrier", hazard: "hazard_tile" };
      tile.append(img(`${BASE}/environment/obstacles/${files[obstacle.kind]}.png`, obstacle.kind));
      board.append(tile);
    });
    this.state.vehicles.forEach((vehicle) => board.append(this.renderVehicle(vehicle)));
    const targetRow = this.levelData.vehicles.find((v) => v.isTarget)?.y ?? 2;
    const rightGate = node("div", "pj-exit-gate pj-exit-right", "EXIT →");
    rightGate.style.top = `calc(${(targetRow / GRID_SIZE) * 100}% + 4px)`;
    board.append(rightGate);
    board.append(
      node("div", "pj-exit-gate pj-exit-left", "← EXIT"),
      node("div", "pj-exit-gate pj-exit-top", "↑ EXIT"),
      node("div", "pj-exit-gate pj-exit-bottom", "↓ EXIT"),
    );
    boardWrap.append(board);
    const bottom = node("footer", "pj-bottom");
    bottom.append(node("span", "pj-stage", `${this.levelData.stage.toUpperCase()} • ${this.state.exited} VEHICLES CLEARED`));
    bottom.append(node("span", "pj-instruction", "Drag cars along their direction to move them out of the parking lot."));
    wrap.append(top, toolbar, boardWrap, bottom);
    this.root?.append(wrap);
  }
  private stat(label: string, value: string): HTMLElement {
    const item = node("div", "pj-stat");
    item.append(node("small", "", label), node("strong", "", value));
    return item;
  }
  private renderVehicle(vehicle: Vehicle): HTMLElement {
    const el = button("", `pj-car pj-car-${vehicle.orientation}`);
    el.dataset.car = vehicle.id;
    el.dataset.orientation = vehicle.orientation;
    el.style.gridColumn = `${vehicle.x + 1} / span ${vehicle.orientation === "horizontal" ? vehicle.length : 1}`;
    el.style.gridRow = `${vehicle.y + 1} / span ${vehicle.orientation === "vertical" ? vehicle.length : 1}`;
    const color = COLORS.includes(vehicle.color as typeof COLORS[number]) ? vehicle.color : "blue";
    el.append(img(`${BASE}/cars/top_view/car_${color}_top.png`, `${color} vehicle`));
    if (vehicle.isTarget) el.classList.add("pj-car-target");
    if (this.selected === vehicle.id) el.classList.add("is-selected");
    return el;
  }
}
export function createParkingJam3DGame(): IGame { return new ParkingJam3DGame(); }
