import * as THREE from "three";
import type { BusCockpit } from "./cockpit";
import { switches } from "./dashboardControls";

const DROPS = 700;
const W = 960;
const H = 540;

// Score 0-4000 day, then afternoon, evening, night from 10000, and day again at 15000.
const CLOCK = [[0, 0], [4000, 0], [7000, 0.2], [9000, 0.45], [10000, 1], [14000, 1], [15000, 0]];
function darkness(score: number) {
  const p = score % 15000;
  const i = CLOCK.findIndex(([at]) => at > p);
  const [a, from] = CLOCK[i - 1];
  const [b, to] = CLOCK[i];
  return from + ((to - from) * (p - a)) / (b - a);
}

// Sudden showers: drops on the windscreen, falling rain, darker light and rain sound. R toggles.
export class Weather {
  private raining = false;
  private dry = false;
  private level = 0;
  private timer = 20 + Math.random() * 15;
  private canvas = document.createElement("canvas");
  private glass: THREE.CanvasTexture;
  private rain: THREE.LineSegments;
  private pending = 0;
  private lastAngle = 0;
  private skip = 0;
  private cleaning = 0;
  private stars: THREE.Points;
  private moon: THREE.Sprite;
  private headlight = new THREE.SpotLight(0xfff0cc, 0, 110, 0.65, 0.7, 0);
  private base?: {
    lights: [THREE.Light, number][];
    sky: THREE.MeshBasicMaterial[];
    road: THREE.MeshStandardMaterial[];
    fog?: THREE.Color;
  };
  private audio?: AudioContext;
  private gain?: GainNode;

  constructor(
    private scene: THREE.Scene,
    private camera: THREE.Camera,
    private cockpit: BusCockpit,
    private maps: { sky: THREE.Texture; road: THREE.Texture },
  ) {
    this.canvas.width = W;
    this.canvas.height = H;
    this.glass = new THREE.CanvasTexture(this.canvas);
    this.glass.colorSpace = THREE.SRGBColorSpace;
    cockpit.addGlass(this.glass);

    const points = new Float32Array(DROPS * 6);
    for (let i = 0; i < DROPS; i += 1) this.place(points, i, Math.random() * 12);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(points, 3));
    this.rain = new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({ color: 0xc4d2de, transparent: true, opacity: 0 }),
    );
    this.rain.frustumCulled = false;
    this.rain.visible = false;
    scene.add(this.rain);
    window.addEventListener("keydown", this.onKey);

    const sky: number[] = [];
    for (let i = 0; i < 900; i += 1) {
      const a = Math.random() * Math.PI * 2;
      const y = 0.04 + Math.random() * 0.8;
      const r = Math.sqrt(1 - y * y);
      sky.push(Math.cos(a) * r * 380, y * 380, Math.sin(a) * r * 380);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(sky, 3));
    this.stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({
      color: 0xffffff, size: 1.8, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false,
    }));
    this.stars.frustumCulled = false;

    const face = document.createElement("canvas");
    face.width = face.height = 128;
    const c = face.getContext("2d");
    if (c) {
      const glow = c.createRadialGradient(64, 64, 26, 64, 64, 64);
      glow.addColorStop(0, "rgba(210,225,255,.45)");
      glow.addColorStop(1, "rgba(210,225,255,0)");
      c.fillStyle = glow;
      c.fillRect(0, 0, 128, 128);
      c.fillStyle = "#f4f1df";
      c.beginPath();
      c.arc(64, 64, 28, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "rgba(160,160,150,.45)";
      for (const [x, y, r] of [[54, 55, 7], [73, 70, 9], [66, 48, 4], [55, 77, 5]]) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fill();
      }
    }
    const map = new THREE.CanvasTexture(face);
    map.colorSpace = THREE.SRGBColorSpace;
    this.moon = new THREE.Sprite(new THREE.SpriteMaterial({ map, opacity: 0, fog: false, depthWrite: false }));
    this.moon.scale.set(55, 55, 1);
    scene.add(this.stars, this.moon, this.headlight, this.headlight.target);
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.code === "KeyR" && !event.repeat && !event.ctrlKey && !event.metaKey) this.change();
    // T previews the next time of day without changing the score.
    if (event.code === "KeyT" && !event.repeat) this.skip += 2500;
    void this.audio?.resume();
  };

  private change() {
    if (this.dry) return;
    this.raining = !this.raining;
    this.timer = this.raining ? 30 + Math.random() * 20 : 40 + Math.random() * 40;
    if (this.raining) this.startSound();
  }

  private startSound() {
    if (this.audio) return;
    const audio = new AudioContext();
    const buffer = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 2400;
    this.gain = audio.createGain();
    this.gain.gain.value = 0;
    source.connect(filter).connect(this.gain).connect(audio.destination);
    source.start();
    this.audio = audio;
    void audio.resume();
  }

  setAudible(audible: boolean) {
    if (this.audio) this.gain?.gain.setTargetAtTime(audible ? this.level * 0.07 : 0, this.audio.currentTime, 0.05);
  }

  mute() {
    if (!this.audio) return;
    this.gain?.gain.cancelScheduledValues(this.audio.currentTime);
    this.gain?.gain.setValueAtTime(0, this.audio.currentTime);
  }

  private place(points: Float32Array, i: number, y: number) {
    const x = (Math.random() - 0.5) * 34;
    const z = -2 - Math.random() * 30;
    points.set([x, y, z, x, y - 0.45, z], i * 6);
  }

  private collect() {
    const lights: [THREE.Light, number][] = [];
    const sky: THREE.MeshBasicMaterial[] = [];
    const road: THREE.MeshStandardMaterial[] = [];
    this.scene.traverse((item) => {
      if (item instanceof THREE.Light) lights.push([item, item.intensity]);
      if (!(item instanceof THREE.Mesh)) return;
      const material = item.material;
      if (material instanceof THREE.MeshBasicMaterial && material.map === this.maps.sky) sky.push(material);
      if (material instanceof THREE.MeshStandardMaterial && material.map === this.maps.road) road.push(material);
    });
    return { lights, sky, road, fog: this.scene.fog?.color.clone() };
  }

  private drawGlass(dt: number) {
    const c = this.canvas.getContext("2d");
    if (!c) return;
    // Light rain: a few new drops each second
    if (switches.clean) {
      switches.clean = false;
      this.cleaning = 3;
    }
    this.pending += this.raining && this.cleaning <= 0 ? dt * 45 : 0;
    for (; this.pending >= 1; this.pending -= 1) {
      const x = Math.random() * W;
      const y = Math.random() * H * 0.55;
      const r = 1.2 + Math.random() * 3.2;
      const drop = c.createRadialGradient(x - r / 3, y - r / 3, 0, x, y, r);
      drop.addColorStop(0, "rgba(255,255,255,.85)");
      drop.addColorStop(0.55, "rgba(170,190,210,.3)");
      drop.addColorStop(1, "rgba(40,55,70,.55)");
      c.fillStyle = drop;
      c.beginPath();
      c.ellipse(x, y, r * 0.8, r, 0, 0, Math.PI * 2);
      c.fill();
    }
    c.save();
    c.globalCompositeOperation = "destination-out";
    // Each rubber blade wipes the ring sector it has just passed over.
    const angle = this.cockpit.wiperAngle;
    if (Math.abs(angle - this.lastAngle) > 0.001) {
      const from = Math.min(angle, this.lastAngle) - Math.PI / 2 - 0.03;
      const to = Math.max(angle, this.lastAngle) - Math.PI / 2 + 0.03;
      for (const [x, y] of this.cockpit.wiperPivots) {
        c.beginPath();
        c.arc(x / 2, y / 2, 225, from, to);
        c.arc(x / 2, y / 2, 60, to, from, true);
        c.fill();
      }
    }
    // The clean switch fades every drop on the front and side glass over three seconds.
    if (this.cleaning > 0) {
      this.cleaning -= dt;
      c.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 1.6)})`;
      c.fillRect(0, 0, W, H);
      if (this.cleaning <= 0) c.clearRect(0, 0, W, H);
    }
    // Remaining water slowly dries once the shower ends.
    if (!this.raining) {
      c.fillStyle = `rgba(0,0,0,${Math.min(1, dt * 0.25)})`;
      c.fillRect(0, 0, W, H);
    }
    c.restore();
    this.lastAngle = angle;
    this.glass.needsUpdate = true;
  }

  // dry: in or near the desert, where it never rains.
  update(dt: number, score: number, dry = false) {
    this.base ??= this.collect();
    this.dry = dry;
    if (dry) {
      this.raining = false;
      this.timer = Math.max(this.timer, 15);
    }
    this.timer -= dt;
    if (this.timer <= 0) this.change();
    this.level = THREE.MathUtils.clamp(this.level + (this.raining ? dt / 4 : -dt / (dry ? 3 : 6)), 0, 1);
    const dark = this.level;
    const time = score + this.skip;
    const night = darkness(time);
    const p = time % 15000;
    const sunset = Math.max(0, 1 - Math.abs(p - 8500) / 2000, 1 - Math.abs(p - 14500) / 600);
    for (const [light, intensity] of this.base.lights) light.intensity = intensity * (1 - 0.55 * dark) * (1 - 0.78 * night);
    for (const material of this.base.sky) {
      material.color.setRGB(1, 1, 1)
        .lerp(new THREE.Color(1, 0.5, 0.28), sunset * 0.8)
        .lerp(new THREE.Color(0.012, 0.022, 0.06), night ** 1.5)
        .multiplyScalar(1 - 0.55 * dark);
    }
    for (const material of this.base.road) material.roughness = 0.82 - 0.55 * dark;
    if (this.base.fog) {
      this.scene.fog?.color.copy(this.base.fog)
        .lerp(new THREE.Color(0xd9946a), sunset * 0.7)
        .lerp(new THREE.Color(0x070d1c), night)
        .multiplyScalar(1 - 0.45 * dark);
    }
    (this.scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 1 - 0.8 * night;
    this.cockpit.setShade((1 - 0.35 * dark) * (1 - 0.55 * night));

    const clear = Math.max(0, night * 2 - 1) * (1 - dark);
    const eye = this.camera.position;
    this.stars.position.copy(eye);
    (this.stars.material as THREE.PointsMaterial).opacity = clear;
    this.moon.position.set(eye.x + 75, eye.y + 85, eye.z - 330);
    this.moon.material.opacity = clear;
    this.headlight.position.set(eye.x, 1.4, eye.z - 1);
    this.headlight.target.position.set(eye.x, 0, eye.z - 30);
    this.headlight.intensity = night * 3;

    this.rain.visible = dark > 0.01;
    (this.rain.material as THREE.LineBasicMaterial).opacity = 0.45 * dark;
    if (this.rain.visible) {
      this.rain.position.set(this.camera.position.x, 0, this.camera.position.z);
      const attribute = this.rain.geometry.attributes.position as THREE.BufferAttribute;
      const points = attribute.array as Float32Array;
      for (let i = 0; i < DROPS; i += 1) {
        points[i * 6 + 1] -= dt * 16;
        points[i * 6 + 4] -= dt * 16;
        if (points[i * 6 + 1] < 0) this.place(points, i, 9 + Math.random() * 3);
      }
      attribute.needsUpdate = true;
    }
    this.drawGlass(dt);
  }

  dispose() {
    window.removeEventListener("keydown", this.onKey);
    void this.audio?.close();
    this.glass.dispose();
    this.stars.geometry.dispose();
    (this.stars.material as THREE.Material).dispose();
    this.moon.material.map?.dispose();
    this.moon.material.dispose();
    this.stars.removeFromParent();
    this.moon.removeFromParent();
    this.headlight.removeFromParent();
    this.headlight.target.removeFromParent();
    this.rain.geometry.dispose();
    (this.rain.material as THREE.Material).dispose();
    this.rain.removeFromParent();
  }
}
