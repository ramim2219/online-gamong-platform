import type { IGame } from "@/core/game-sdk";
import type { GameSDK } from "@/core/game-sdk";

import {
  applyTubeMove,
  cloneTubes,
  createPuzzle,
  findHint,
  getPuzzleDifficulty,
  getTopGroupLength,
  isPuzzleSolved,
  type ColorId,
  type TubeMove,
  type Tubes,
} from "./model";

const ROOT = "/games/color-sort-puzzle";
const SOUND_FILES = {
  ambient: `${ROOT}/audio/music/color-sort-background.wav`,
  button: `${ROOT}/audio/sfx/button-click.wav`,
  hint: `${ROOT}/audio/sfx/hint.wav`,
  invalid: `${ROOT}/audio/sfx/invalid-move.wav`,
  level: `${ROOT}/audio/sfx/level-complete.wav`,
  levelUp: `${ROOT}/audio/sfx/level-up.wav`,
  pourComplete: `${ROOT}/audio/sfx/liquid-pour-complete.wav`,
  pourStart: `${ROOT}/audio/sfx/liquid-pour-start.wav`,
  select: `${ROOT}/audio/sfx/tube-select.wav`,
  undo: `${ROOT}/audio/sfx/undo.wav`,
  victory: `${ROOT}/audio/sfx/victory.wav`,
} as const;

const SOUND_IDS = {
  button: "csp-button",
  hint: "csp-hint",
  invalid: "csp-invalid",
  level: "csp-level",
  levelUp: "csp-level-up",
  pourComplete: "csp-pour-complete",
  pourStart: "csp-pour-start",
  select: "csp-select",
  undo: "csp-undo",
  victory: "csp-victory",
} as const;

const COLOR_STYLES: Record<ColorId, string> = {
  pink: "#ff168e",
  yellow: "#ffdf00",
  aqua: "#00e8c9",
  purple: "#a82aff",
  blue: "#1658ff",
  green: "#51ed00",
  orange: "#ff8a00",
  red: "#ff192b",
  coral: "#ff654f",
  mint: "#39e6a5",
  indigo: "#5146e5",
  lime: "#b5f000",
  magenta: "#e500d5",
  sky: "#39bfff",
};

interface HistoryEntry {
  tubes: Tubes;
  moves: number;
  score: number;
}

type SoundName = keyof typeof SOUND_FILES;

function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function compactActionButton(
  action: string,
  glyph: string,
  label: string,
): HTMLButtonElement {
  const button = element("button", `csp-icon-btn csp-icon-btn--${action}`, glyph);
  button.type = "button";
  button.dataset.action = action;
  button.setAttribute("aria-label", label);
  button.title = label;
  return button;
}

export class ColorSortPuzzleGame implements IGame {
  private sdk: GameSDK | null = null;
  private container: HTMLElement | null = null;
  private root: HTMLElement | null = null;
  private board: HTMLElement | null = null;
  private status: HTMLElement | null = null;
  private levelValue: HTMLElement | null = null;
  private scoreValue: HTMLElement | null = null;
  private bestValue: HTMLElement | null = null;
  private movesValue: HTMLElement | null = null;

  private tubes: Tubes = [];
  private history: HistoryEntry[] = [];
  private selectedTube: number | null = null;
  private hintMove: TubeMove | null = null;
  private level = 1;
  private moveCount = 0;
  private message = "Tap a tube to select its top color.";
  private isPaused = false;
  private isAnimating = false;
  private destroyed = false;
  private pourTimer: number | null = null;
  private hintTimer: number | null = null;
  private levelTimer: number | null = null;
  private levelTransitionPending = false;
  private transitionOverlay: HTMLElement | null = null;
  private pourEffect: HTMLElement | null = null;
  private abortSignal: AbortSignal | null = null;

  async initialize(
    container: HTMLElement,
    sdk: GameSDK,
    signal: AbortSignal,
  ): Promise<void> {
    if (signal.aborted) return;

    this.container = container;
    this.sdk = sdk;
    this.abortSignal = signal;

    this.registerAudio();

    this.tubes = createPuzzle(this.level);
    this.buildInterface();
    this.render();

    this.root?.addEventListener("click", this.handleClick);
    container.addEventListener("keydown", this.handleKeyDown);
    signal.addEventListener("abort", this.destroy, { once: true });
  }

  start(): void {
    if (this.destroyed) return;
    this.isPaused = false;
    this.message = "Sort every color into its own tube.";
    this.render();
    this.playAmbient();
  }

  pause(): void {
    this.isPaused = true;
    if (this.levelTimer !== null) {
      window.clearTimeout(this.levelTimer);
      this.levelTimer = null;
    }
    this.message = "Game paused";
    this.render();
  }

  resume(): void {
    if (this.destroyed) return;
    this.isPaused = false;
    this.message = this.levelTransitionPending
      ? "Level complete! Get ready for the next puzzle."
      : "Keep sorting!";
    this.render();
    this.playAmbient();
    if (this.levelTransitionPending) this.scheduleNextLevel();
  }

  restart(): void {
    if (this.destroyed) return;
    this.clearTimers();
    this.transitionOverlay?.remove();
    this.transitionOverlay = null;
    this.pourEffect?.remove();
    this.pourEffect = null;
    this.level = 1;
    this.moveCount = 0;
    this.selectedTube = null;
    this.hintMove = null;
    this.history = [];
    this.isAnimating = false;
    this.isPaused = false;
    this.levelTransitionPending = false;
    this.tubes = createPuzzle(this.level);
    this.message = "New puzzle. Good luck!";
    this.render();
    this.playSound("button");
    this.playAmbient();
  }

  destroy = (): void => {
    if (this.destroyed) return;
    this.destroyed = true;
    this.clearTimers();

    this.root?.removeEventListener("click", this.handleClick);
    this.container?.removeEventListener("keydown", this.handleKeyDown);
    this.abortSignal?.removeEventListener("abort", this.destroy);

    this.root?.remove();
    this.root = null;
    this.board = null;
    this.container = null;
    this.sdk = null;
    this.abortSignal = null;
  };

  private registerAudio(): void {
    const sdk = this.sdk;
    if (!sdk) return;

    sdk.audio.registerSound("csp-button", SOUND_FILES.button, 0.55);
    sdk.audio.registerSound("csp-hint", SOUND_FILES.hint, 0.7);
    sdk.audio.registerSound("csp-invalid", SOUND_FILES.invalid, 0.65);
    sdk.audio.registerSound("csp-level", SOUND_FILES.level, 0.75);
    sdk.audio.registerSound("csp-level-up", SOUND_FILES.levelUp, 0.9);
    sdk.audio.registerSound("csp-pour-complete", SOUND_FILES.pourComplete, 0.7);
    sdk.audio.registerSound("csp-pour-start", SOUND_FILES.pourStart, 0.65);
    sdk.audio.registerSound("csp-select", SOUND_FILES.select, 0.55);
    sdk.audio.registerSound("csp-undo", SOUND_FILES.undo, 0.65);
    sdk.audio.registerSound("csp-victory", SOUND_FILES.victory, 0.8);
  }

  private playSound(name: Exclude<SoundName, "ambient">): void {
    const sdk = this.sdk;
    if (!sdk) return;
    void sdk.audio.playSound(SOUND_IDS[name]);
  }

  private playAmbient(): void {
    const sdk = this.sdk;
    if (!sdk) return;
    if (!sdk.settings.current.musicEnabled) return;
    void sdk.audio.playMusic(SOUND_FILES.ambient, 0.22);
  }

  private buildInterface(): void {
    const container = this.container;
    if (!container) return;

    const root = element("section", "color-sort-game");
    root.setAttribute("aria-label", "Color Sort Puzzle game");

    const top = element("header", "csp-topbar");
    const leftActions = element("div", "csp-topbar__left");
    leftActions.append(
      compactActionButton("sound", "⚙", "Sound settings"),
      compactActionButton("hint", "✦", "Show a hint"),
    );

    const level = this.makeStat("LEVEL", "1");
    const score = this.makeStat("COINS", "0");
    const best = this.makeStat("BEST", "0");
    const moves = this.makeStat("MOVES", "0");

    this.levelValue = level.value;
    this.scoreValue = score.value;
    this.bestValue = best.value;
    this.movesValue = moves.value;

    level.root.classList.add("csp-level-card");
    const rightActions = element("div", "csp-topbar__right");
    rightActions.append(
      compactActionButton("undo", "↶", "Undo last move"),
      compactActionButton("restart", "↻", "Restart level"),
    );
    top.append(leftActions, level.root, rightActions);

    const hud = element("div", "csp-mini-hud");
    score.root.classList.add("csp-coin-counter");
    hud.append(score.root);
    const hiddenStats = element("div", "csp-hidden-stats");
    hiddenStats.append(best.root, moves.root);
    hud.append(hiddenStats);

    const boardWrap = element("main", "csp-board-wrap");
    const instruction = element(
      "p",
      "csp-instruction",
      "Tap a tube, then tap a matching-color or empty tube.",
    );
    const board = element("div", "csp-tube-grid");
    board.setAttribute("aria-label", "Color sorting tubes");
    this.board = board;
    boardWrap.append(instruction, board);

    const status = element("div", "csp-status", this.message);
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    this.status = status;

    const controls = element("footer", "csp-toolbar");
    controls.append(
      compactActionButton("pause", "Ⅱ", "Pause game"),
      compactActionButton("home", "⌂", "Pause and return to menu"),
    );

    root.append(top, hud, boardWrap, status, controls);
    container.replaceChildren(root);
    this.root = root;
  }

  private makeStat(
    label: string,
    initialValue: string,
  ): { root: HTMLElement; value: HTMLElement } {
    const root = element("div", "csp-stat");
    const caption = element("span", "csp-stat__label", label);
    const value = element("strong", "csp-stat__value", initialValue);
    root.append(caption, value);
    return { root, value };
  }

  private handleClick = (event: MouseEvent): void => {
    const target = event.target;
    if (!(target instanceof Element) || this.destroyed) return;

    const actionButton = target.closest<HTMLButtonElement>("[data-action]");
    if (actionButton && this.root?.contains(actionButton)) {
      this.handleAction(actionButton.dataset.action ?? "");
      return;
    }

    const tubeButton = target.closest<HTMLButtonElement>("[data-tube]");
    if (tubeButton && this.root?.contains(tubeButton)) {
      const index = Number(tubeButton.dataset.tube);
      if (Number.isInteger(index)) this.handleTubeTap(index);
    }
  };

  private handleKeyDown = (event: KeyboardEvent): void => {
    if (event.repeat || this.destroyed) return;

    if (event.code === "KeyZ") {
      event.preventDefault();
      this.undo();
    } else if (event.code === "KeyH") {
      event.preventDefault();
      this.showHint();
    } else if (event.code === "KeyR") {
      event.preventDefault();
      this.restart();
    }
  };

  private handleAction(action: string): void {
    this.playSound("button");

    switch (action) {
      case "undo":
        this.undo();
        break;
      case "hint":
        this.showHint();
        break;
      case "pause":
      case "home":
        this.sdk?.pause();
        break;
      case "restart":
        this.sdk?.restart();
        break;
      case "sound": {
        const current = this.sdk?.settings.current;
        if (!current || !this.sdk) return;
        const enabled = !(current.soundEnabled && current.musicEnabled);
        this.sdk.settings.update({
          soundEnabled: enabled,
          musicEnabled: enabled,
        });
        this.message = enabled ? "Sound enabled" : "Sound muted";
        this.render();
        if (enabled) this.playAmbient();
        break;
      }
      default:
        break;
    }
  }

  private handleTubeTap(index: number): void {
    if (
      this.isPaused ||
      this.isAnimating ||
      this.levelTransitionPending ||
      !this.sdk?.state.is("running")
    ) {
      return;
    }

    const tube = this.tubes[index];
    if (!tube) return;

    this.hintMove = null;

    if (this.selectedTube === null) {
      if (tube.length === 0) {
        this.message = "Choose a tube that contains liquid.";
        this.playSound("invalid");
      } else {
        this.selectedTube = index;
        this.message = "Now choose an empty tube or a tube with the same top color.";
        this.playSound("select");
      }
      this.render();
      return;
    }

    if (this.selectedTube === index) {
      this.selectedTube = null;
      this.message = "Selection cleared.";
      this.render();
      return;
    }

    const move = applyTubeMove(this.tubes, this.selectedTube, index);

    if (!move) {
      if (tube.length > 0) {
        this.selectedTube = index;
        this.message = "That move is not allowed. Selected the new tube instead.";
      } else {
        this.selectedTube = null;
        this.message = "Not enough free space in that tube.";
      }
      this.playSound("invalid");
      this.render();
      return;
    }

    this.animateMove(this.selectedTube, index, move);
  }

  private animateMove(from: number, to: number, nextTubes: Tubes): void {
    if (!this.root) return;

    const source = this.tubes[from];
    const destination = this.tubes[to];
    if (!source || !destination) return;

    const color = source[source.length - 1];
    const count = getTopGroupLength(source);
    const duration = 1450 + Math.max(0, count - 1) * 220;

    this.isAnimating = true;
    this.root.dataset.pouring = "true";
    this.createPourEffect(from, to, color, duration);

    this.message = "Pouring liquid...";
    this.renderStatsAndStatus();
    this.playSound("pourStart");

    this.pourTimer = window.setTimeout(() => {
      if (this.destroyed) return;

      const currentSource = this.tubes[from];
      const currentDestination = this.tubes[to];
      if (!currentSource || !currentDestination) {
        this.isAnimating = false;
        const originalTube = this.board?.querySelector<HTMLElement>(`[data-tube="${from}"]`);
        originalTube?.style.removeProperty("visibility");
        const originalLiquid = originalTube?.querySelector<SVGSVGElement>(".csp-liquid-svg");
        if (originalLiquid) originalLiquid.style.removeProperty("opacity");
        this.pourEffect?.remove();
        this.pourEffect = null;
        if (this.root) delete this.root.dataset.pouring;
        return;
      }

      this.history.push({
        tubes: cloneTubes(this.tubes),
        moves: this.moveCount,
        score: this.sdk?.score.current ?? 0,
      });

      this.tubes = nextTubes;
      this.moveCount += 1;
      this.selectedTube = null;
      this.hintMove = null;
      this.sdk?.score.add(10);

      if (this.tubes[to].length === 4 && this.tubes[to].every((item) => item === color)) {
        this.sdk?.score.add(20);
        this.message = "Perfect tube! Bonus points!";
      } else {
        this.message = `${count} ${count === 1 ? "layer" : "layers"} sorted.`;
      }

      this.isAnimating = false;
      // The travelling clone has reached the target. Restore the grid tube
      // immediately before the board is re-rendered with the new liquid state.
      const originalTube = this.board?.querySelector<HTMLElement>(`[data-tube="${from}"]`);
      originalTube?.style.removeProperty("visibility");
      const originalLiquid = originalTube?.querySelector<SVGSVGElement>(".csp-liquid-svg");
      originalLiquid?.style.removeProperty("opacity");
      this.pourEffect?.remove();
      this.pourEffect = null;
      if (this.root) delete this.root.dataset.pouring;
      this.playSound("pourComplete");

      if (isPuzzleSolved(this.tubes)) {
        this.completeLevel();
      } else {
        this.render();
      }
    }, duration);
  }

  private createPourEffect(
    from: number,
    to: number,
    color: ColorId,
    duration: number,
  ): void {
    const root = this.root;
    const sourceTube = this.board?.querySelector<HTMLElement>(`[data-tube="${from}"]`);
    const targetTube = this.board?.querySelector<HTMLElement>(`[data-tube="${to}"]`);
    if (!root || !sourceTube || !targetTube) return;

    const r = root.getBoundingClientRect();
    const src = sourceTube.getBoundingClientRect();
    const dst = targetTube.getBoundingClientRect();
    const w = sourceTube.offsetWidth;
    const h = sourceTube.offsetHeight;
    const x = dst.left - r.left + dst.width / 2;
    const y = dst.top - r.top + dst.height * .044;
    const side = x + h * .8 < r.width ? 1 : -1;
    const angle = -side * 76;
    const gap = Math.max(12, h * .15);
    const overlay = element("div", "csp-pour-effect csp-real-pour");
    overlay.setAttribute("aria-hidden", "true");
    // Use a dedicated, visible overlay layer. The source tube itself stays in
    // the board as an empty glass silhouette, so it never appears to vanish.
    overlay.style.cssText = "position:absolute!important;inset:0!important;display:block!important;overflow:visible!important;visibility:visible!important;opacity:1!important;pointer-events:none!important;z-index:1000!important;";
    const flying = sourceTube.cloneNode(true) as HTMLElement;
    flying.removeAttribute("data-tube");
    flying.className = "csp-tube csp-flying-bottle";
    flying.querySelector(".csp-tube-number")?.remove();
    flying.style.cssText = `position:absolute!important;display:block!important;visibility:visible!important;opacity:1!important;left:0!important;top:0!important;margin:0!important;padding:0!important;width:${w}px!important;height:${h}px!important;max-width:none!important;transform-origin:50% 4.4%!important;pointer-events:none!important;z-index:1001!important;`;
    const startX = src.left - r.left + src.width / 2 - w / 2;
    const startY = src.top - r.top;
    const pose = (px: number, py: number, deg: number) => `translate(${px}px,${py}px) rotate(${deg}deg)`;
    const start = pose(startX,startY,0);
    const end = pose(x-w/2,y-gap-h*.044,angle);
    flying.style.transform = start;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns,"svg");
    svg.setAttribute("viewBox",`0 0 ${r.width} ${r.height}`);
    svg.setAttribute("class","csp-real-stream");
    const stream = document.createElementNS(ns,"path");
    stream.setAttribute("fill","none");
    stream.setAttribute("stroke",COLOR_STYLES[color]);
    stream.setAttribute("stroke-width",String(Math.max(2,w*.045)));
    stream.setAttribute("stroke-linecap","round");
    svg.append(stream);
    overlay.append(svg,flying);
    root.append(overlay);
    this.pourEffect = overlay;
    // Hide the original grid tube for the full travel/pour animation. The
    // visible cloned tube above is the only source bottle on screen, preventing
    // the duplicate-bottle effect while it moves toward the destination.
    sourceTube.style.setProperty("visibility", "hidden", "important");
    const sourceSvg = flying.querySelector(".csp-liquid-svg") as SVGSVGElement;
    if (sourceSvg) {
      sourceSvg.style.setProperty("display", "block", "important");
      sourceSvg.style.setProperty("visibility", "visible", "important");
      sourceSvg.style.setProperty("opacity", "1", "important");
    }
    const targetSvg = targetTube.querySelector(".csp-liquid-svg") as SVGSVGElement;
    // Rename cloned clip/gradient IDs so the hidden original cannot affect rendering.
    sourceSvg.querySelectorAll("[id]").forEach(node => {
      const old = node.id; const fresh = old + "-flight"; node.id = fresh;
      sourceSvg.querySelectorAll("[clip-path],[fill]").forEach(child => {
        for (const attr of ["clip-path","fill"]) if (child.getAttribute(attr) === `url(#${old})`) child.setAttribute(attr,`url(#${fresh})`);
      });
    });
    const sourceGroup = sourceSvg.querySelector("g")!;
    const targetGroup = targetSvg.querySelector("g")!;
    const count = getTopGroupLength(this.tubes[from]);
    const sourceLength = this.tubes[from].length;
    const targetLength = this.tubes[to].length;
    const layer = 56.5;
    const base = 338;
    const moving = document.createElementNS(ns,"rect");
    moving.setAttribute("x","42"); moving.setAttribute("width","123"); moving.setAttribute("fill",COLOR_STYLES[color]);
    targetGroup.append(moving);
    const sourceClip = document.createElementNS(ns,"clipPath");
    const clipId = `flight-drain-${Date.now()}`;
    sourceClip.id = clipId;
    const mask = document.createElementNS(ns,"rect");
    mask.setAttribute("x","0"); mask.setAttribute("width","207");
    sourceClip.append(mask); sourceSvg.querySelector("defs")!.append(sourceClip);
    const inner = document.createElementNS(ns,"g");
    while(sourceGroup.firstChild) inner.append(sourceGroup.firstChild);
    inner.setAttribute("clip-path",`url(#${clipId})`); sourceGroup.append(inner);
    const began = performance.now();
    const frame = (now: number) => {
      if (!overlay.isConnected || this.destroyed) return;
      const t = Math.min(1,(now-began)/duration);
      const ease = (v:number) => v*v*(3-2*v);
      const travel = t < .23 ? ease(t/.23) : t > .78 ? ease((1-t)/.22) : 1;
      flying.style.transform = pose(startX+(x-w/2-startX)*travel,startY+(y-gap-h*.044-startY)*travel,angle*travel);
      const progress = Math.max(0,Math.min(1,(t-.23)/.55));
      const sy = base-(sourceLength-count*progress)*layer;
      mask.setAttribute("y",String(sy)); mask.setAttribute("height",String(365-sy));
      const ty = base-(targetLength+count*progress)*layer;
      moving.setAttribute("y",String(ty)); moving.setAttribute("height",String(count*progress*layer));
      moving.style.setProperty("height",`${count*progress*layer}px`,"important");
      moving.style.setProperty("width","123px","important");
      const surface = dst.top-r.top+dst.height*ty/365;
      stream.setAttribute("d",`M ${x} ${y-gap} L ${x} ${surface}`);
      stream.style.opacity = t >= .23 && t < .78 ? "1" : "0";
      if(t<1) window.requestAnimationFrame(frame);
    };
    window.requestAnimationFrame(frame);
  }

  private undo(): void {
    if (this.isAnimating || this.levelTransitionPending || this.history.length === 0 || !this.sdk?.state.is("running")) {
      this.message = "There is no move to undo.";
      this.renderStatsAndStatus();
      return;
    }

    const previous = this.history.pop();
    if (!previous) return;

    this.tubes = cloneTubes(previous.tubes);
    this.moveCount = previous.moves;
    this.selectedTube = null;
    this.hintMove = null;
    this.sdk.score.set(previous.score);
    this.message = "Last move undone.";
    this.playSound("undo");
    this.render();
  }

  private showHint(): void {
    if (this.isAnimating || !this.sdk?.state.is("running")) return;

    const hint = findHint(this.tubes);
    if (!hint) {
      this.message = "No valid move found. Try undo or restart.";
      this.playSound("invalid");
      this.renderStatsAndStatus();
      return;
    }

    this.hintMove = hint;
    this.selectedTube = hint.from;
    this.message = `Try pouring tube ${hint.from + 1} into tube ${hint.to + 1}.`;
    this.playSound("hint");
    this.render();

    if (this.hintTimer !== null) window.clearTimeout(this.hintTimer);
    this.hintTimer = window.setTimeout(() => {
      this.hintMove = null;
      this.render();
    }, 1800);
  }

  private completeLevel(): void {
    const sdk = this.sdk;
    if (!sdk) return;

    sdk.score.add(100 + this.level * 10);
    this.message = `Level ${this.level} complete!`;
    this.playSound("levelUp");
    this.levelTransitionPending = this.level < 30;
    this.render();
    this.showLevelTransition();
    if (this.level < 30) this.scheduleNextLevel();
  }

  private showLevelTransition(): void {
    const root = this.root;
    if (!root) return;

    this.transitionOverlay?.remove();
    const overlay = element("div", "csp-level-transition");
    overlay.setAttribute("role", "status");
    overlay.setAttribute("aria-live", "assertive");

    const sticker = element("div", "csp-level-transition__sticker", "✓");
    sticker.setAttribute("aria-hidden", "true");

    const title = element("strong", "csp-level-transition__title", `LEVEL ${this.level} COMPLETE`);
    const subtitleText = this.level >= 30
      ? "ALL 30 LEVELS COMPLETE! AMAZING WORK!"
      : `GET READY FOR LEVEL ${this.level + 1}`;
    const subtitle = element("span", "csp-level-transition__subtitle", subtitleText);

    overlay.append(sticker, title, subtitle);
    root.append(overlay);
    this.transitionOverlay = overlay;

    window.requestAnimationFrame(() => overlay.classList.add("is-visible"));
  }

  private scheduleNextLevel(): void {
    if (this.destroyed || this.isPaused || !this.levelTransitionPending) return;
    if (this.levelTimer !== null) window.clearTimeout(this.levelTimer);

    this.levelTimer = window.setTimeout(() => {
      this.levelTimer = null;
      if (this.destroyed || this.isPaused) return;

      this.transitionOverlay?.classList.remove("is-visible");
      this.transitionOverlay?.remove();
      this.transitionOverlay = null;

      this.levelTransitionPending = false;
      this.level += 1;
      this.moveCount = 0;
      this.selectedTube = null;
      this.hintMove = null;
      this.history = [];
      this.tubes = createPuzzle(this.level);
      this.message = `Welcome to level ${this.level}!`;
      this.render();
    }, 2200);
  }

  private render(): void {
    if (!this.root || !this.board) return;

    const difficulty = getPuzzleDifficulty(this.level);
    this.root.dataset.tubes = String(this.tubes.length);
    this.root.dataset.colors = String(difficulty.colorCount);
    this.root.dataset.theme = this.level <= 12 ? "1" : this.level <= 20 ? "2" : "3";
    this.root.dataset.sound = this.sdk?.settings.current.soundEnabled ? "on" : "off";

    if (this.isAnimating && this.pourEffect?.isConnected) {
      this.renderStatsAndStatus();
      return;
    }
    this.board.replaceChildren();

    this.tubes.forEach((tube, index) => {
      const button = element("button", "csp-tube");
      button.type = "button";
      button.dataset.tube = String(index);
      button.setAttribute("aria-label", this.getTubeLabel(tube, index));
      button.setAttribute("aria-pressed", String(this.selectedTube === index));

      if (this.selectedTube === index) button.classList.add("is-selected");
      if (this.hintMove?.from === index || this.hintMove?.to === index) {
        button.classList.add("is-hinted");
      }

      // Render liquid directly in SVG coordinates matching tube-outline.svg.
      // The clip path follows the actual inner glass chamber, so no segment
      // can extend above the rim or below the rounded base.
      const svgNs = "http://www.w3.org/2000/svg";
      const liquidSvg = document.createElementNS(svgNs, "svg");
      liquidSvg.classList.add("csp-liquid-svg");
      liquidSvg.setAttribute("viewBox", "0 0 207 365");
      liquidSvg.setAttribute("preserveAspectRatio", "none");
      liquidSvg.setAttribute("aria-hidden", "true");

      const defs = document.createElementNS(svgNs, "defs");
      const clipId = `csp-liquid-chamber-${this.level}-${index}-${Math.random().toString(36).slice(2)}`;
      const clipPath = document.createElementNS(svgNs, "clipPath");
      clipPath.setAttribute("id", clipId);
      clipPath.setAttribute("clipPathUnits", "userSpaceOnUse");

      const chamber = document.createElementNS(svgNs, "path");
      chamber.setAttribute(
        "d",
        "M43 105 Q43 88 66 76 L66 35 L141 35 L141 76 Q164 88 164 105 L164 320 Q164 338 146 338 L61 338 Q43 338 43 320 Z",
      );
      clipPath.append(chamber);
      defs.append(clipPath);
      liquidSvg.append(defs);

      const liquidGroup = document.createElementNS(svgNs, "g");
      liquidGroup.setAttribute("clip-path", `url(#${clipId})`);

      const liquidCapacity = 4;
      const chamberTop = 112;
      const chamberBottom = 338;
      const segmentHeight = (chamberBottom - chamberTop) / liquidCapacity;

      // Tube arrays are bottom-to-top: index 0 is the lowest segment.
      tube.forEach((color, segmentIndex) => {
        const rect = document.createElementNS(svgNs, "rect");
        const y = chamberBottom - (segmentIndex + 1) * segmentHeight;
        rect.setAttribute("class", "csp-liquid-svg-segment");
        rect.setAttribute("x", "42");
        rect.setAttribute("y", String(y));
        rect.setAttribute("width", "123");
        rect.style.setProperty("width", "123px", "important");
        rect.setAttribute("height", String(segmentHeight + 0.5));
        rect.style.setProperty("height", `${segmentHeight + 0.5}px`, "important");
        const gradient = document.createElementNS(svgNs, "linearGradient");
        const gradientId = `${clipId}-${segmentIndex}`;
        gradient.setAttribute("id", gradientId);
        for (const [offset, fill, opacity] of [["0%", "#000", ".22"], ["18%", "#fff", ".30"], ["42%", COLOR_STYLES[color], "1"], ["100%", "#000", ".18"]]) {
          const stop = document.createElementNS(svgNs, "stop");
          stop.setAttribute("offset", offset);
          stop.setAttribute("stop-color", fill);
          stop.setAttribute("stop-opacity", opacity);
          gradient.append(stop);
        }
        defs.append(gradient);
        rect.setAttribute("fill", COLOR_STYLES[color]);
        rect.setAttribute("data-color", color);
        liquidGroup.append(rect);
        const shine = rect.cloneNode() as SVGRectElement;
        shine.setAttribute("fill", `url(#${gradientId})`);
        liquidGroup.append(shine);
        for (let b = 0; b < 4; b++) {
          const bubble = document.createElementNS(svgNs, "circle");
          bubble.setAttribute("cx", String(58 + ((b * 37 + segmentIndex * 17) % 94)));
          bubble.setAttribute("cy", String(y + 12 + (b * 11 % 32)));
          bubble.setAttribute("r", String(2 + b % 3));
          bubble.setAttribute("fill", "#ffffff");
          bubble.setAttribute("fill-opacity", ".14");
          bubble.setAttribute("stroke", "#ffffff");
          bubble.setAttribute("stroke-opacity", ".40");
          liquidGroup.append(bubble);
        }

        const surface = document.createElementNS(svgNs, "path");
        surface.setAttribute("class", "csp-liquid-svg-surface");
        surface.setAttribute(
          "d",
          `M43 ${y + 1} Q103.5 ${y + 10} 164 ${y + 1}`,
        );
        surface.setAttribute("fill", "none");
        surface.setAttribute("stroke", "rgba(255,255,255,.22)");
        surface.setAttribute("stroke-width", "2.2");
        liquidGroup.append(surface);
      });

      liquidSvg.append(liquidGroup);
      liquidSvg.style.position = "absolute";
      liquidSvg.style.inset = "0";
      liquidSvg.style.width = "100%";
      liquidSvg.style.height = "100%";
      liquidSvg.style.zIndex = "1";
      liquidSvg.style.pointerEvents = "none";

      const glass = element("img", "csp-tube-glass");
      glass.src = `${ROOT}/images/assets/tube-outline.svg`;
      glass.alt = "";
      glass.draggable = false;

      const number = element("span", "csp-tube-number", String(index + 1));
      button.append(liquidSvg, glass, number);
      this.board?.append(button);
    });

    this.renderStatsAndStatus();
    this.updateToolbarState();
  }

  private renderStatsAndStatus(): void {
    if (this.levelValue) this.levelValue.textContent = String(this.level);
    if (this.scoreValue) this.scoreValue.textContent = String(this.sdk?.score.current ?? 0);
    if (this.bestValue) this.bestValue.textContent = String(this.sdk?.score.highScore ?? 0);
    if (this.movesValue) this.movesValue.textContent = String(this.moveCount);
    if (this.status) this.status.textContent = this.message;
  }

  private updateToolbarState(): void {
    const root = this.root;
    if (!root) return;

    const undo = root.querySelector<HTMLButtonElement>('[data-action="undo"]');
    if (undo) undo.disabled = this.history.length === 0;

    const sound = root.querySelector<HTMLButtonElement>('[data-action="sound"]');
    if (sound) {
      const enabled = this.sdk?.settings.current.soundEnabled ?? true;
      sound.setAttribute("aria-label", enabled ? "Mute sound" : "Enable sound");
      sound.classList.toggle("is-muted", !enabled);
    }
  }

  private getTubeLabel(tube: ColorId[], index: number): string {
    if (tube.length === 0) return `Tube ${index + 1}, empty`;
    const top = tube[tube.length - 1];
    return `Tube ${index + 1}, ${tube.length} of 4 layers, top color ${top}`;
  }

  private clearTimers(): void {
    if (this.pourTimer !== null) window.clearTimeout(this.pourTimer);
    if (this.hintTimer !== null) window.clearTimeout(this.hintTimer);
    if (this.levelTimer !== null) window.clearTimeout(this.levelTimer);
    this.pourTimer = null;
    this.hintTimer = null;
    this.levelTimer = null;
  }
}

export function createColorSortPuzzleGame(): IGame {
  return new ColorSortPuzzleGame();
}
