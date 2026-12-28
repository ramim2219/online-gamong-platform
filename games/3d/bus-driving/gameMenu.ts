import { MENU_CSS } from "./menuTheme";
import { DashboardControls } from "./dashboardControls";

// On-screen game menu, synthesized engine sound and music, best distance.
const KEY = "bus-driving-best-score";

export class GameMenu {
  paused = false;
  private root = document.createElement("div");
  private panel = document.createElement("div");
  private audio?: AudioContext;
  private engine?: OscillatorNode;
  private engineGain?: GainNode;
  private dashboard: DashboardControls;
  private sound = true;
  private score = 0;
  private scoreBox = document.createElement("div");
  private info = document.createElement("div");
  private resume!: HTMLButtonElement;
  private pauseButton!: HTMLButtonElement;

  constructor() {
    const style = document.createElement("style");
    style.textContent = MENU_CSS;
    this.root.className = "bm";
    this.scoreBox.className = "bm-score";
    this.scoreBox.textContent = "Score 0";
    this.panel.className = "bm-panel";
    this.panel.hidden = true;
    this.info.className = "bm-text";
    const button = (parent: HTMLElement, label: string, action: (el: HTMLButtonElement) => void) => {
      const el = document.createElement("button");
      el.type = "button";
      el.textContent = label;
      el.onclick = () => {
        this.startAudio();
        action(el);
        el.blur();
      };
      parent.appendChild(el);
      return el;
    };
    this.pauseButton = button(this.root, "Pause", () => this.setPaused(!this.paused));
    this.pauseButton.className = "bm-pause";
    this.panel.appendChild(this.info);
    this.resume = button(this.panel, "Resume", () => this.setPaused(false));
    button(this.panel, "Restart", () => {
      this.save();
      window.location.reload();
    });
    button(this.panel, "High score", () => this.show(`High score: ${this.best()}`));
    button(this.panel, "How to play", () => this.show("W or ↑: gas\nS or ↓: brake\nA D or ← →: steer\nP: pause\nZ X C: previous, on/off, next song\n- =: volume   V: AC\nN: hazard   M: wiper   H: horn"));
    button(this.panel, "About", () => this.show("Bus Driving 3D\nA driver-seat bus game built with Three.js."));
    button(this.panel, "Sound: on", (el) => {
      this.sound = !this.sound;
      this.dashboard.muted = !this.sound;
      el.textContent = `Sound: ${this.sound ? "on" : "off"}`;
    });
    this.root.append(style, this.scoreBox);
    this.dashboard = new DashboardControls(this.root);
    this.root.append(this.panel);
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("pointerdown", this.startAudio);
  }

  private onKey = (event: KeyboardEvent) => {
    this.startAudio();
    if (event.code === "KeyP" && !event.repeat) this.setPaused(!this.paused);
  };

  private setPaused(value: boolean) {
    this.paused = value;
    this.dashboard.setPaused(value);
    this.save();
    this.show("Game paused");
    this.panel.hidden = !value;
    this.pauseButton.hidden = value;
    if (value) {
      this.resume.focus();
      this.engineGain?.gain.setValueAtTime(0, this.audio?.currentTime ?? 0);
    }
  }

  private show(text: string) {
    this.info.textContent = text;
  }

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
    if (host && !this.root.isConnected) {
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      host.appendChild(this.root);
    }
    this.score = score;
    if (this.root.style.width !== `${canvas.clientWidth}px` || this.root.style.height !== `${canvas.clientHeight}px`) {
      this.root.style.inset = "auto";
      this.root.style.left = `${canvas.offsetLeft}px`;
      this.root.style.top = `${canvas.offsetTop}px`;
      this.root.style.width = `${canvas.clientWidth}px`;
      this.root.style.height = `${canvas.clientHeight}px`;
    }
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

  silence() {
    this.engineGain?.gain.setValueAtTime(0, this.audio?.currentTime ?? 0);
    this.dashboard.setPaused(true);
  }

  dispose() {
    this.save();
    this.silence();
    this.dashboard.dispose();
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("pointerdown", this.startAudio);
    void this.audio?.close();
    this.root.remove();
  }
}
