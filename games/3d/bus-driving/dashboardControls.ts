// Clickable dashboard: radio (your own audio files), volume, AC and horn.
// Put songs in public/games/bus-driving-3d/music/ and list them in playlist.json.
export const switches = { wiper: false, clean: false };
// Positions are percentages of the cockpit photo, so controls sit on the real instruments.
const CSS = `
.bm{container-type:size}
.bm .dc{position:absolute;padding:0;margin:0;pointer-events:auto;background:transparent;color:#fff;box-shadow:none;
  border:0;border-radius:5px;font:700 max(8px,.75cqw) system-ui,sans-serif;min-width:0}
.bm .dc.on{box-shadow:0 0 6px #ffb627}
.bm .dc:hover{background:#ffffff22}
.bm .dc:active,.bm .dc.tap{transform:scale(.9);background:#ffffff33}
.bm .dc.round{border-radius:50%}
.bm .dc.blink{animation:dc-blink .8s steps(1) infinite}
@keyframes dc-blink{50%{background:#ff8a00}}
.dc-screen{position:absolute;left:63.34%;top:57.49%;width:13.46%;height:14.56%;box-sizing:border-box;padding:.6cqw .2cqw 0;
  clip-path:polygon(1.3% .7%,99.6% 7.3%,99.6% 98.5%,.4% 91.2%);overflow-y:auto;pointer-events:auto;color:#7ff0e0;
  font:600 max(8px,.7cqw) system-ui,sans-serif;text-align:left}
.dc-screen div{padding:1px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.dc-screen .now{background:#7ff0e0;color:#07131f}
.dc-smoke{position:absolute;top:69%;width:3%;aspect-ratio:1;border-radius:50%;pointer-events:none;opacity:0;
  background:radial-gradient(circle,rgba(235,245,255,.6),rgba(235,245,255,0) 70%);display:none}
.dc-smoke.on{display:block;animation:dc-puff 2.4s ease-out infinite}
@keyframes dc-puff{15%{opacity:.8}100%{opacity:0;transform:translate(var(--drift),-260%) scale(3.2)}}
`;

const MUSIC = "/games/bus-driving-3d/music/";
const SONGS = [
  { name: "Mujhse Mohabbat Ka", src: `${MUSIC}song1.mp3` },
  { name: "Raah Mein Unse Mulaqat", src: `${MUSIC}song2.mp3` },
];

export class DashboardControls {
  muted = false;
  private keys: Record<string, HTMLButtonElement> = {};
  private parts: HTMLElement[] = [];
  private songs = SONGS;
  private index = 0;
  private playing = false;
  private paused = false;
  private player = new Audio();
  private screen = document.createElement("div");
  private playButton!: HTMLButtonElement;
  private audio?: AudioContext;
  private horn: OscillatorNode[] = [];
  private hum?: GainNode;

  constructor(root: HTMLElement) {
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement) => {
      const node = document.createElement(tag);
      node.className = className;
      parent?.appendChild(node);
      return node;
    };
    const style = el("style", "");
    style.textContent = CSS;
    // Left vent at 17.9% of the width, right vent at 83.3%.
    const smoke = [16.4, 81.8].flatMap((left, side) =>
      [0, 1, 2, 3, 4].map((i) => {
        const puff = el("div", "dc-smoke");
        puff.style.left = `${left}%`;
        puff.style.animationDelay = `${i * 0.48}s`;
        puff.style.setProperty("--drift", `${(side ? -1 : 1) * (40 + i * 14)}%`);
        return puff;
      }),
    );
    this.screen = el("div", "dc-screen", root);
    this.show("Radio off");
    const spot = (key: string, label: string, title: string, box: number[], action: () => void, round = false) => {
      const node = el("button", round ? "dc round" : "dc", root);
      node.type = "button";
      node.textContent = label;
      node.title = `${title} (${key})`;
      node.setAttribute("aria-label", node.title);
      const [left, top, width, height] = box;
      node.style.cssText = `left:${left}%;top:${top}%;width:${width}%;height:${height}%`;
      node.onclick = () => {
        this.tick();
        action();
        node.blur();
      };
      node.addEventListener("pointerdown", (event) => event.stopPropagation());
      this.keys[key] = node;
      this.parts.push(node);
      return node;
    };

    this.player.volume = 0.25;
    const volume = (step: number) => {
      this.player.volume = Math.min(1, Math.max(0, this.player.volume + step));
      this.show(`Volume ${Math.round(this.player.volume * 100)}%`);
    };
    spot("z", "⏮", "Previous song", [61, 56.9, 1.9, 2.3], () => this.skip(-1));
    this.playButton = spot("x", "▶", "Radio on or off", [61, 59.3, 1.9, 2.3], () => this.setPlaying(!this.playing));
    spot("c", "⏭", "Next song", [61, 61.7, 1.9, 2.3], () => this.skip(1));
    spot("-", "−", "Volume down", [63.5, 74, 3.1, 5.5], () => volume(-0.1), true);
    spot("=", "+", "Volume up", [74, 74.9, 3.1, 5.5], () => volume(0.1), true);
    const ac = spot("v", "AC", "Air conditioning", [68.7, 74.4, 3.1, 5.5], () => {
      const active = ac.classList.toggle("on");
      smoke.forEach((puff) => puff.classList.toggle("on", active));
      this.context();
      this.hum?.gain.setValueAtTime(active && !this.muted ? 0.015 : 0, this.audio!.currentTime);
    });
    const hazard = spot("n", "▲", "Hazard lights", [23.3, 67.8, 1.9, 4.9], () => hazard.classList.toggle("blink"));
    const wiper = spot("m", "⌇", "Wiper", [21.3, 67.8, 1.9, 4.9], () => {
      switches.wiper = !switches.wiper;
      wiper.classList.toggle("on", switches.wiper);
    });
    wiper.classList.toggle("on", switches.wiper);
    spot("f", "✦", "Clean all glass", [25.2, 67.8, 1.9, 4.9], () => (switches.clean = true));

    const horn = spot("h", "", "Horn", [39.8, 77.5, 12, 18], () => {}, true);
    horn.onclick = null;
    horn.onpointerdown = () => {
      this.tick();
      this.setHorn(true);
    };
    horn.onpointerup = horn.onpointerleave = horn.onpointercancel = () => this.setHorn(false);

    this.show("Radio off");
    this.player.onended = () => this.skip(1);
    this.player.onerror = () => (this.show(`song${this.index + 1}.mp3 not found`));
    this.parts.push(style, ...smoke, this.screen);
    root.append(style, ...smoke);
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKey);
    window.addEventListener("blur", this.stopHorn);
  }

  private onKey = (event: KeyboardEvent) => {
    const key = event.key.toLowerCase();
    const node = this.keys[key];
    if (!node || this.paused || event.ctrlKey || event.metaKey) return;
    const down = event.type === "keydown";
    node.classList.toggle("tap", down);
    if (event.repeat) return;
    if (key === "h") {
      if (down) this.tick();
      this.setHorn(down);
    } else if (down) node.click();
  };

  // Short mechanical "tok" for every switch.
  private tick() {
    if (this.muted) return;
    const audio = this.context();
    const o = audio.createOscillator();
    const gain = audio.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(900, audio.currentTime);
    o.frequency.exponentialRampToValueAtTime(140, audio.currentTime + 0.04);
    gain.gain.setValueAtTime(0.25, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.06);
    o.connect(gain).connect(audio.destination);
    o.start();
    o.stop(audio.currentTime + 0.07);
  }

  private stopHorn = () => this.setHorn(false);

  private context() {
    if (!this.audio) {
      this.audio = new AudioContext();
      const fan = this.audio.createOscillator();
      this.hum = this.audio.createGain();
      fan.frequency.value = 95;
      this.hum.gain.value = 0;
      fan.connect(this.hum).connect(this.audio.destination);
      fan.start();
    }
    void this.audio.resume();
    return this.audio;
  }

  private setHorn(on: boolean) {
    this.horn.forEach((o) => o.stop());
    this.horn = [];
    if (!on || this.muted || this.paused) return;
    const audio = this.context();
    const gain = audio.createGain();
    gain.gain.value = 0.08;
    gain.connect(audio.destination);
    this.horn = [330, 415].map((pitch) => {
      const o = audio.createOscillator();
      o.type = "square";
      o.frequency.value = pitch;
      o.connect(gain);
      o.start();
      return o;
    });
  }

  // Status line followed by the clickable playlist.
  private show(status: string) {
    const row = (text: string, current = false) => {
      const node = document.createElement("div");
      node.textContent = text;
      if (current) node.className = "now";
      return node;
    };
    const list = this.songs.map((song, i) => {
      const node = row(`${i + 1}. ${song.name}`, i === this.index);
      node.onclick = () => {
        this.tick();
        this.index = i;
        this.setPlaying(true, true);
      };
      return node;
    });
    this.screen.replaceChildren(row(status), ...list);
  }

  private skip(step: number) {
    if (!this.songs.length) return;
    this.index = (this.index + step + this.songs.length) % this.songs.length;
    this.setPlaying(true, true);
  }

  private setPlaying(on: boolean, reload = false) {
    if (!this.songs.length) return;
    this.playing = on;
    this.playButton.textContent = on ? "⏸" : "▶";
    const song = this.songs[this.index];
    if (reload || !this.player.src) this.player.src = song.src;
    this.show(on ? `♪ ${song.name}` : "Radio off");
    if (on && !this.paused) this.player.play().catch(() => (this.show(`song${this.index + 1}.mp3 not found`)));
    else this.player.pause();
  }

  setPaused(value: boolean) {
    this.paused = value;
    this.setHorn(false);
    if (value) {
      this.player.pause();
      void this.audio?.suspend();
    } else {
      void this.audio?.resume();
      if (this.playing) void this.player.play().catch(() => {});
    }
  }

  dispose() {
    this.setPaused(true);
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKey);
    window.removeEventListener("blur", this.stopHorn);
    void this.audio?.close();
    this.parts.forEach((part) => part.remove());
  }
}
