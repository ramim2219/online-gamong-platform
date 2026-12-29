import { MENU_CSS } from "./menuTheme";
import { DashboardControls } from "./dashboardControls";

// Start menu, pause menu, information panels, engine sound and best score.
const KEY = "bus-driving-best-score";
const SKIP = "bus-driving-skip-menu";

const HOW_TO_PLAY: [string, string[]][] = [
  ["Goal", ["Drive as far as you can and score points while the bus is moving.", "Hitting another vehicle or a rickshaw ends the game.", "The higher your score, the more traffic appears."]],
  ["Driving", ["W or ↑: gas", "S or ↓: brake", "A D or ← →: steer", "P: pause"]],
  ["Dashboard (click or key)", ["Z / X / C: previous song, on/off, next song", "- / =: volume down and up", "V: AC", "N: hazard lights", "M: wiper", "F: clean all glass", "H: horn (hold)"]],
  ["Weather and time", ["Rain can start at any time. Use the wiper or the clean switch.", "Score 0–4,000 is day, then afternoon and evening.", "10,000–14,000 is night. At 15,000 it is day again, and the cycle repeats.", "R: rain on/off. T: move the time of day forward."]],
];

export class GameMenu {
  paused = true;
  sound = true;
  private root = document.createElement("div");
  private scoreBox: HTMLDivElement;
  private home: HTMLDivElement;
  private pauseBox: HTMLDivElement;
  private sheet: HTMLDivElement;
  private sheetTitle: HTMLHeadingElement;
  private sheetBody: HTMLDivElement;
  private pauseButton: HTMLButtonElement;
  private soundButtons: HTMLButtonElement[] = [];
  private dashboard: DashboardControls;
  private audio?: AudioContext;
  private engine?: OscillatorNode;
  private engineGain?: GainNode;
  private score = 0;

  private active = true;
  private opener?: HTMLButtonElement;

  private sheetOpen() {
    return Boolean(this.sheet) && !this.sheet.hidden;
  }

  private box(): HTMLElement | null {
    if (this.sheetOpen()) return this.sheet;
    if (!this.home.hidden) return this.home;
    return this.paused ? this.pauseBox : null;
  }

  isOpen() {
    return this.box() !== null;
  }

  // Keeps the keyboard on the menu, or gives it back to the bus.
  private focusMenu(preferred?: HTMLButtonElement) {
    const box = this.box();
    if (!box) {
      this.root.parentElement?.focus({ preventScroll: true });
      return;
    }
    const target = [preferred, this.opener].find((node) => node && box.contains(node));
    (target ?? box.querySelector("button"))?.focus({ preventScroll: true });
  }

  constructor() {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent: HTMLElement, text = "") => {
      const node = document.createElement(tag);
      node.className = className;
      node.textContent = text;
      parent.appendChild(node);
      return node;
    };
    const button = (parent: HTMLElement, label: string, action: () => void, extra = "") => {
      const node = el("button", `btn ${extra}`, parent, label);
      node.type = "button";
      node.onclick = (event) => {
        this.startAudio();
        // detail is 0 when Enter or Space pressed the button.
        const keyboard = event.detail === 0;
        const hadSheet = this.sheetOpen();
        node.blur();
        action();
        if (!hadSheet && this.sheetOpen()) this.opener = node;
        if (keyboard) this.focusMenu(node);
      };
      return node;
    };
    const common = (parent: HTMLElement) => {
      button(parent, "How to Play", () => this.open("How to Play", HOW_TO_PLAY));
      button(parent, "High Score", () => {
        this.save();
        this.open("High Score", [["Best score", [String(this.best())]]]);
      });
      button(parent, "About", () => this.open("About", [["Bus Driving 3D", ["A driver-seat bus game on a Bangladeshi road, built with Three.js."]]]));
      this.soundButtons.push(button(parent, "Sound: on", () => this.toggleSound()));
    };

    this.root.className = "bm";
    el("style", "", this.root).textContent = MENU_CSS;
    this.scoreBox = el("div", "bm-score", this.root, "Score 0");
    this.dashboard = new DashboardControls(this.root);
    this.pauseButton = button(this.root, "Pause", () => this.setPaused(true), "bm-pause");

    this.pauseBox = el("div", "bm-pausebox", this.root);
    el("h2", "", this.pauseBox, "Game Paused (v22)");
    button(this.pauseBox, "Resume", () => this.setPaused(false));
    button(this.pauseBox, "Restart", () => this.reload(true));
    common(this.pauseBox);
    button(this.pauseBox, "Main Menu", () => this.reload(false));

    this.home = el("div", "bm-home", this.root);
    const logo = el("img", "bm-logo", this.home);
    logo.src = "/games/bus-driving-3d/menu/logo.png";
    logo.alt = "Bus Driving 3D";
    const list = el("div", "bm-list", this.home);
    button(list, "Play", () => this.play());
    common(list);

    this.sheet = el("div", "bm-sheet", this.root);
    this.sheetTitle = el("h2", "", this.sheet);
    this.sheetBody = el("div", "bm-body", this.sheet);
    button(this.sheet, "Back", () => (this.sheet.hidden = true));
    this.sheet.hidden = this.pauseBox.hidden = true;

    // Restart goes straight back into the game.
    let skip = false;
    try {
      skip = sessionStorage.getItem(SKIP) === "1";
      sessionStorage.removeItem(SKIP);
    } catch {
      // Storage can be blocked: the menu is simply shown.
    }
    if (skip) this.play();
    else {
      this.pauseButton.hidden = this.scoreBox.hidden = true;
      this.dashboard.setPaused(true);
    }

    window.addEventListener("keydown", this.onKey, true);
    window.addEventListener("pointerdown", this.startAudio);
  }

  private play() {
    this.home.hidden = true;
    this.scoreBox.hidden = false;
    this.setPaused(false);
  }

  private reload(skipMenu: boolean) {
    this.save();
    try {
      if (skipMenu) sessionStorage.setItem(SKIP, "1");
    } catch {
      // The menu will show again.
    }
    window.location.reload();
  }

  private open(title: string, sections: [string, string[]][]) {
    this.sheetTitle.textContent = title;
    this.sheetBody.replaceChildren();
    for (const [heading, lines] of sections) {
      const h = document.createElement("h3");
      h.textContent = heading;
      this.sheetBody.appendChild(h);
      for (const line of lines) {
        const p = document.createElement("p");
        p.textContent = line;
        this.sheetBody.appendChild(p);
      }
    }
    this.sheet.hidden = false;
    this.sheetBody.scrollTop = 0;
  }

  private toggleSound() {
    this.sound = !this.sound;
    this.dashboard.muted = !this.sound;
    for (const node of this.soundButtons) node.textContent = `Sound: ${this.sound ? "on" : "off"}`;
  }

  private setPaused(value: boolean) {
    this.paused = value;
    this.save();
    this.pauseBox.hidden = !value;
    this.pauseButton.hidden = value;
    this.sheet.hidden = true;
    this.dashboard.setPaused(value);
    if (value) this.engineGain?.gain.setValueAtTime(0, this.audio?.currentTime ?? 0);
  }

  // Runs before the game's own key handlers, so menus can hold them back.
  private onKey = (event: KeyboardEvent) => {
    this.startAudio();
    // At game over or a page pause, the overlay above the game takes the keys.
    if (!this.active) return;
    const pauseKey = event.code === "KeyP" || event.key === "Escape";
    const box = this.box();
    if (!box) {
      if (pauseKey) {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!event.repeat) {
          this.setPaused(true);
          this.focusMenu();
        }
      }
      return;
    }
    event.stopImmediatePropagation();
    const buttons = Array.from(box.querySelectorAll("button"));
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (pauseKey) {
      event.preventDefault();
      if (event.repeat) return;
      if (this.sheetOpen()) this.sheet.hidden = true;
      else if (this.home.hidden) this.setPaused(false);
      this.focusMenu();
    } else if (event.key.startsWith("Arrow")) {
      event.preventDefault();
      const step = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
      if (box === this.sheet) {
        this.sheetBody.scrollTop += step * 60;
        buttons[0]?.focus();
      } else {
        buttons[(Math.max(at, step > 0 ? -1 : 0) + step + buttons.length) % buttons.length]?.focus();
      }
    } else if (event.key === "Enter" && at < 0) {
      event.preventDefault();
      this.focusMenu();
    }
  };

  private startAudio = () => {
    if (this.audio) {
      void this.audio.resume();
      return;
    }
    const audio = new AudioContext();
    const filter = audio.createBiquadFilter();
    const gain = audio.createGain();
    const engine = audio.createOscillator();
    engine.type = "sawtooth";
    filter.frequency.value = 220;
    gain.gain.value = 0;
    engine.connect(filter).connect(gain).connect(audio.destination);
    engine.start();
    this.audio = audio;
    this.engine = engine;
    this.engineGain = gain;
  };

  update(canvas: HTMLCanvasElement, speed: number, score: number) {
    const host = canvas.parentElement;
    const firstTime = host && !this.root.isConnected;
    if (host && firstTime) {
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      host.appendChild(this.root);
      this.focusMenu();
    }
    // Keep the menus and switches exactly over the game picture.
    const style = this.root.style;
    if (style.width !== `${canvas.clientWidth}px` || style.height !== `${canvas.clientHeight}px`) {
      style.inset = "auto";
      style.left = `${canvas.offsetLeft}px`;
      style.top = `${canvas.offsetTop}px`;
      style.width = `${canvas.clientWidth}px`;
      style.height = `${canvas.clientHeight}px`;
    }
    this.score = score;
    this.scoreBox.textContent = `Score ${score}`;
    if (!this.audio) return;
    const now = this.audio.currentTime;
    this.engine?.frequency.setTargetAtTime(42 + speed * 3, now, 0.1);
    this.engineGain?.gain.setTargetAtTime(this.sound && !this.paused ? 0.09 : 0, now, 0.1);
  }

  private best() {
    try {
      return Number(localStorage.getItem(KEY)) || 0;
    } catch {
      return 0;
    }
  }

  save() {
    try {
      localStorage.setItem(KEY, String(Math.max(this.best(), this.score)));
    } catch {
      // Storage can be blocked; the game still works.
    }
  }

  // Gives the radio and dashboard keys back after game over or a pause.
  wake() {
    this.active = true;
    this.dashboard.setPaused(this.paused || !this.home.hidden);
  }

  silence() {
    this.active = false;
    this.engineGain?.gain.cancelScheduledValues(this.audio?.currentTime ?? 0);
    this.engineGain?.gain.setValueAtTime(0, this.audio?.currentTime ?? 0);
    this.dashboard.setPaused(true);
  }

  dispose() {
    this.save();
    this.silence();
    this.dashboard.dispose();
    window.removeEventListener("keydown", this.onKey, true);
    window.removeEventListener("pointerdown", this.startAudio);
    void this.audio?.close();
    this.root.remove();
  }
}
