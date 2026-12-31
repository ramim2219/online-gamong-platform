import * as THREE from "three";
import {
  switches, handReach, renderReachHand, pressReach, releaseReach, finishReach,
  REACH_TRAVEL, REACH_HOLD_END, REACH_END,
} from "./dashboardControls";

// Photo cockpit with transparent windows, plus live speed and mirror on top.
// Positions are in 1920x1080 screen coordinates.
export class BusCockpit {
  private root = new THREE.Group();
  private k: number;
  private photo: THREE.Texture;
  private canvas = document.createElement("canvas");
  private screenTexture: THREE.CanvasTexture;
  private shown = -1;
  private maps: THREE.Texture[] = [];
  private wheel!: THREE.Mesh;
  private wheelMaps!: THREE.Texture[];
  private reachSerial = handReach.serial;
  private reachAge = 2;
  private reachSide = 0;
  private target = new THREE.Vector2();
  private rest!: Float32Array;
  private wipers: THREE.Group[] = [];
  private shaded: THREE.MeshBasicMaterial[] = [];
  wiperAngle = -1.45;
  readonly wiperPivots = [[800, 600], [1300, 600]] as const;
  private sweep = 0;
  private pedals: THREE.Mesh[] = [];
  private dials: { canvas: HTMLCanvasElement; texture: THREE.CanvasTexture }[] = [];

  constructor(private camera: THREE.PerspectiveCamera) {
    this.k = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) / 1080;
    camera.add(this.root);
    this.photo = new THREE.TextureLoader().load("/games/bus-driving-3d/cockpit.png");
    this.photo.colorSpace = THREE.SRGBColorSpace;
    this.add(this.photo, 0, 0, 1920, 1080, 100);

    const P = 1920 / 1672;
    this.canvas.width = 208;
    this.canvas.height = 242;
    this.screenTexture = new THREE.CanvasTexture(this.canvas);
    this.screenTexture.colorSpace = THREE.SRGBColorSpace;
    this.add(this.screenTexture, 820, 626, 122, 142, 101);

    for (const x of [639, 894]) {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 160;
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      this.add(texture, x * P - 70, 617 * P - 70, 140, 140, 101);
      this.dials.push({ canvas, texture });
    }

    const loader = new THREE.TextureLoader();
    const load = (name: string) => {
      const map = loader.load(`/games/bus-driving-3d/${name}.png`);
      map.colorSpace = THREE.SRGBColorSpace;
      this.maps.push(map);
      return map;
    };
    // Pedals sit beside the wheel so the driver can see them move.
    for (const [name, x, y, w, h] of [["brake", 1165, 835, 107, 68], ["gas", 1295, 800, 52, 132]] as const) {
      const pedal = this.add(load(name), x * P, y * P, w * P, h * P, 102);
      this.pedals.push(pedal);
    }

    // Steering wheel and hands: a fine mesh that twists with the steering
    this.wheelMaps = [load("wheel"), load("wheel_right_only"), load("wheel_left_only")];
    this.wheel = this.add(this.wheelMaps[0], 250 * P, 500 * P, 1037 * P, 583 * P, 103);
    this.wheel.geometry.dispose();
    this.wheel.geometry = new THREE.PlaneGeometry(1037 * P * this.k, 583 * P * this.k, 80, 48);
    this.rest = new Float32Array(this.wheel.geometry.attributes.position.array);

    // Cockpit art that dims in bad weather (screens and mirror stay bright)
    for (const item of this.root.children) {
      if (item instanceof THREE.Mesh && item.renderOrder !== 101) {
        this.shaded.push(item.material as THREE.MeshBasicMaterial);
      }
    }

    // Two wipers: a metal arm carrying a rubber blade
    const blade = this.paint(32, 500, (c) => {
      c.fillStyle = "#3a3f45";
      c.fillRect(13, 140, 6, 360);
      c.fillStyle = "#0b0c0d";
      c.fillRect(9, 0, 14, 370);
      c.fillStyle = "#565c63";
      c.fillRect(14, 8, 4, 354);
    });
    this.maps.push(blade);
    for (const [x, y] of this.wiperPivots) {
      const mesh = this.add(blade, 960, 540, 32, 440, 99);
      mesh.position.set(0, 220 * this.k, 0);
      const pivot = new THREE.Group();
      pivot.position.set((x - 960) * this.k, (540 - y) * this.k, -1);
      pivot.add(mesh);
      this.root.add(pivot);
      this.wipers.push(pivot);
    }
  }

  addGlass(texture: THREE.Texture) {
    this.add(texture, 0, 0, 1920, 1080, 98);
  }

  setShade(value: number) {
    for (const material of this.shaded) material.color.setScalar(value);
  }

  private paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const context = canvas.getContext("2d");
    if (context) draw(context);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  private add(map: THREE.Texture, x: number, y: number, w: number, h: number, order: number) {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w * this.k, h * this.k),
      new THREE.MeshBasicMaterial({
        map, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
      }),
    );
    mesh.renderOrder = order;
    mesh.position.set((x + w / 2 - 960) * this.k, (540 - y - h / 2) * this.k, -1);
    this.root.add(mesh);
    return mesh;
  }

  // The mirror sits behind the frame, which trims it to the rounded glass.
  addMirror(texture: THREE.Texture) {
    texture.repeat.x = -1;
    texture.offset.x = 1;
    const P = 1920 / 1672;
    const glass = this.add(texture, 331 * P, 9 * P, 125 * P, 236 * P, 99.5);
    const mask = new THREE.TextureLoader().load("/games/bus-driving-3d/mirror-mask.png");
    this.maps.push(mask);
    (glass.material as THREE.MeshBasicMaterial).alphaMap = mask;
  }

  private twist(angle: number) {
    const position = this.wheel.geometry.attributes.position;
    const cx = (881 - 960) * this.k - this.wheel.position.x;
    const cy = (540 - 913) * this.k - this.wheel.position.y;
    for (let i = 0; i < position.count; i += 1) {
      const x = this.rest[i * 3] - cx;
      const y = this.rest[i * 3 + 1] - cy;
      // Full turn at the rim and hands, fading out along the forearms.
      const t = THREE.MathUtils.clamp((570 - Math.hypot(x, y) / this.k) / 171, 0, 1);
      const a = angle * t * t * (3 - 2 * t);
      position.setXY(i, cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a));
    }
    position.needsUpdate = true;
  }

  private animateReach(dt: number, steering: number) {
    if (handReach.active && this.reachSerial !== handReach.serial) {
      this.reachSerial = handReach.serial;
      this.reachSide = handReach.x < 46 ? 0 : 1;
      this.target.set(handReach.x * 19.2, handReach.y * 10.8);
      this.reachAge = 0;
    }
    // Never skip the contact pose or press/hold phase, even on a slow frame.
    if (!handReach.active) this.reachAge = REACH_END;
    else if (this.reachAge < REACH_TRAVEL)
      this.reachAge = Math.min(REACH_TRAVEL, this.reachAge + Math.max(0, dt));
    else if (this.reachAge < REACH_HOLD_END)
      this.reachAge = Math.min(REACH_HOLD_END, this.reachAge + Math.max(0, dt));
    else this.reachAge += Math.max(0, dt);
    const active = handReach.active && this.reachAge < REACH_END;
    const side = this.reachSide;
    const material = this.wheel.material as THREE.MeshBasicMaterial;
    const map = this.wheelMaps[active ? side + 1 : 0];
    if (material.map !== map) { material.map = map; material.needsUpdate = true; }
    if (!active) {
      renderReachHand(null);
      if (handReach.active) finishReach(this.reachSerial);
      return;
    }
    const t = this.reachAge < REACH_TRAVEL ? this.reachAge / REACH_TRAVEL
      : this.reachAge < REACH_HOLD_END ? 1
      : 1 - (this.reachAge - REACH_HOLD_END) / (REACH_END - REACH_HOLD_END);
    const ease = t * t * (3 - 2 * t);
    const a = -steering * 0.3;
    const gx = side === 0 ? 640 : 1110;
    const gy = 830;
    const dx = gx - 881, dy = gy - 913;
    const startX = 881 + dx * Math.cos(a) + dy * Math.sin(a);
    const startY = 913 - dx * Math.sin(a) + dy * Math.cos(a);
    const x = THREE.MathUtils.lerp(startX, this.target.x, ease);
    const y = THREE.MathUtils.lerp(startY, this.target.y, ease);
    // Keep the fingertip fixed while the larger sleeve extends below the viewport.
    renderReachHand({ side, x, y });
    // The hand is now at the switch. Toggle its state and play the click once.
    if (this.reachAge >= REACH_TRAVEL) pressReach(this.reachSerial);
    if (this.reachAge >= REACH_HOLD_END) releaseReach(this.reachSerial);
  }

  private drawDial(index: number, value: number, max: number) {
    const { canvas, texture } = this.dials[index];
    const c = canvas.getContext("2d");
    if (!c) return;
    c.clearRect(0, 0, 160, 160);
    c.fillStyle = c.strokeStyle = "#e8ecef";
    c.font = "14px Arial";
    c.textAlign = "center";
    for (let i = 0; i <= 6; i += 1) {
      const a = 2.35 + (i / 6) * 4.7;
      c.fillText(String((max / 6) * i), 80 + Math.cos(a) * 52, 85 + Math.sin(a) * 52);
    }
    const a = 2.35 + THREE.MathUtils.clamp(value / max, 0, 1) * 4.7;
    c.strokeStyle = "#ff4d33";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(80, 80);
    c.lineTo(80 + Math.cos(a) * 58, 80 + Math.sin(a) * 58);
    c.stroke();
    texture.needsUpdate = true;
  }

  update(dt: number, _time: number, steering: number, speed: number, throttle = 0, brake = 0) {
    this.twist(-steering * 0.3);
    this.animateReach(dt, steering);
    // The wipers finish their stroke and park when switched off.
    if (switches.wiper || this.sweep % (Math.PI * 2) > 0.15) this.sweep += dt * 3.2;
    else this.sweep = 0;
    this.wiperAngle = -1.45 + (0.5 - 0.5 * Math.cos(this.sweep)) * 2.4;
    for (const wiper of this.wipers) wiper.rotation.z = -this.wiperAngle;
    this.pedals[0].scale.y = 1 - brake * 0.3;
    this.pedals[1].scale.y = 1 - throttle * 0.3;
    this.drawDial(0, speed * 3.6, 150);
    this.drawDial(1, speed > 0.2 ? 8 + (speed % 9) * 1.8 : 6 + throttle * 6, 30);
    this.root.scale.set(this.camera.aspect / (16 / 9), 1, 1);
    const kmh = Math.round(speed * 3.6);
    const c = this.canvas.getContext("2d");
    if (!c || kmh === this.shown) return;
    this.shown = kmh;
    c.fillStyle = "#0c1a30";
    c.fillRect(0, 0, 208, 242);
    c.textAlign = "center";
    c.fillStyle = "#fff";
    c.font = "bold 84px Arial";
    c.fillText(String(kmh), 104, 140);
    c.font = "26px Arial";
    c.fillText("km/h", 104, 190);
    this.screenTexture.needsUpdate = true;
  }

  dispose() {
    renderReachHand(null);
    this.photo.dispose();
    this.maps.forEach((map) => map.dispose());
    this.screenTexture.dispose();
    this.root.traverse((item) => {
      if (item instanceof THREE.Mesh) {
        item.geometry.dispose();
        (item.material as THREE.Material).dispose();
      }
    });
    this.root.removeFromParent();
  }
}
