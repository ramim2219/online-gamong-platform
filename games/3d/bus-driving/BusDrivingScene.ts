import * as THREE from "three";
import { BaseThreeGameScene } from "@/engines/three";
import { BusCockpit } from "./cockpit";
import { Bridge } from "./bridge";
import { isDesert } from "./desert";
import { GameMenu } from "./gameMenu";
import { Weather } from "./weather";
import { clearModelCache, createModelVehicle, loadTexture } from "./models";

type TrafficDirection = "same" | "oncoming";
type TrafficKind = "sedan" | "van" | "minibus" | "rickshaw";

interface TrafficVehicle {
  homeLane: number;
  group: THREE.Group;
  laneOffset: number;
  direction: TrafficDirection;
  kind: TrafficKind;
  cruiseSpeed: number;
  passed: boolean;
}

interface RoadsideObject {
  group: THREE.Group;
  sideOffset: number;
  initialZ: number;
}

const ROAD_WIDTH = 16;
const ROAD_SEGMENT_LENGTH = 24;
// Road kept behind the bus so the mirror never shows traffic on grass.
const ROAD_BEHIND = 120;
const ROAD_SEGMENT_COUNT = 25;
const ROAD_TOTAL_LENGTH = ROAD_SEGMENT_LENGTH * ROAD_SEGMENT_COUNT;
const PLAYER_LANE_OFFSET = -2.35;
const PLAYER_CAMERA_Z = 5.35;

export class BusDrivingScene extends BaseThreeGameScene {
  private speed = 0;
  private steering = 0;
  private lateralVelocity = 0;
  private busLaneOffset = PLAYER_LANE_OFFSET;
  private distance = 0;
  private elapsed = 0;
  private finished = false;

  private cockpit?: BusCockpit;
  private throttle = 0;
  private mirrorTarget?: THREE.WebGLRenderTarget;
  private mirrorCamera = new THREE.PerspectiveCamera(60, 122 / 232, 0.5, 260);
  private environment?: THREE.WebGLRenderTarget;
  private roughnessTexture?: THREE.CanvasTexture;
  private frame = 0;
  private points = 0;
  private menu?: GameMenu;
  private weather?: Weather;
  private bridge?: Bridge;
  private foliage: THREE.MeshStandardMaterial[] = [];
  private facades: THREE.MeshStandardMaterial[] = [];
  private brake = 0;
  private roadSegments: THREE.Group[] = [];
  private traffic: TrafficVehicle[] = [];
  private roadside: RoadsideObject[] = [];

  private asphaltTexture!: THREE.Texture;
  private grassTexture!: THREE.Texture;
  private skyTexture!: THREE.Texture;

  private mat(
    color: number,
    roughness = 0.72,
    metalness = 0.04,
  ): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color,
      roughness,
      metalness,
    });
  }

  private addBox(
    parent: THREE.Object3D,
    size: [number, number, number],
    position: [number, number, number],
    color: number,
    roughness = 0.72,
    metalness = 0.04,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      this.mat(color, roughness, metalness),
    );
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private addCylinder(
    parent: THREE.Object3D,
    radiusTop: number,
    radiusBottom: number,
    height: number,
    position: [number, number, number],
    color: number,
    radialSegments = 16,
  ): THREE.Mesh {
    const mesh = new THREE.Mesh(
      new THREE.CylinderGeometry(
        radiusTop,
        radiusBottom,
        height,
        radialSegments,
      ),
      this.mat(color, 0.8, 0.02),
    );
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  private canvasTexture(
    width: number,
    height: number,
    draw: (context: CanvasRenderingContext2D) => void,
    repeatX = 1,
    repeatY = 1,
  ): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to create a canvas texture for the bus simulator.");
    }

    draw(context);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = Math.min(
      8,
      this.renderer.capabilities.getMaxAnisotropy(),
    );

    return texture;
  }

  private createTextures(): void {
    this.asphaltTexture = loadTexture("road.jpg", 4, 6);
    this.grassTexture = loadTexture("grass.jpg", 110, 160);
    this.skyTexture = loadTexture("sky.jpg");
  }

  protected createGame(): void {
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.createTextures();

    this.scene.background = new THREE.Color(0xbcd2e2);
    this.scene.fog = new THREE.Fog(0xbcd2e2, 60, 270);

    this.camera.fov = 68;
    this.camera.position.set(0, 3, PLAYER_CAMERA_Z);
    this.camera.rotation.order = "YXZ";
    this.camera.rotation.set(-0.21, 0, 0);
    this.scene.add(this.camera);
    this.camera.updateProjectionMatrix();

    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(420, 32, 20),
      new THREE.MeshBasicMaterial({
        map: this.skyTexture,
        fog: false,
        side: THREE.BackSide,
        depthWrite: false,
      }),
    );
    sky.position.y = 40;
    this.scene.add(sky);

    this.scene.add(
      new THREE.HemisphereLight(0xe5f1ff, 0x5a5948, 0.9),
    );

    const ambient = new THREE.AmbientLight(0xffffff, 0.12);
    this.scene.add(ambient);

    const sun = new THREE.DirectionalLight(0xfff1d6, 2.4);
    sun.position.set(-32, 48, 24);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -65;
    sun.shadow.camera.right = 65;
    sun.shadow.camera.top = 65;
    sun.shadow.camera.bottom = -65;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 180;
    sun.shadow.bias = -0.00018;
    sun.shadow.normalBias = 0.025;
    sun.shadow.camera.updateProjectionMatrix();
    this.scene.add(sun);

    // The sky lights the scene and shows up in paint and glass.
    new THREE.TextureLoader().load("/games/bus-driving-3d/sky.jpg", (panorama) => {
      panorama.colorSpace = THREE.SRGBColorSpace;
      panorama.mapping = THREE.EquirectangularReflectionMapping;
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.environment = pmrem.fromEquirectangular(panorama);
      this.scene.environment = this.environment.texture;
      pmrem.dispose();
      panorama.dispose();
    });

    this.roughnessTexture = this.canvasTexture(512, 512, (ctx) => {
      ctx.fillStyle = "rgb(130,130,130)";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 26; i += 1) {
        ctx.fillStyle = "rgba(12,12,12,0.75)";
        ctx.beginPath();
        ctx.ellipse(Math.random() * 512, Math.random() * 512, 8 + Math.random() * 34,
          14 + Math.random() * 60, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }, 1, 2);
    this.roughnessTexture.colorSpace = THREE.NoColorSpace;

    this.menu = new GameMenu();
    this.createGround();
    this.createRoad();
    this.createRoadside();
    this.createTraffic();
    this.bridge = new Bridge(this.scene);
    this.moveBridge(0);
    this.cockpit = new BusCockpit(this.camera);
    this.mirrorTarget = new THREE.WebGLRenderTarget(256, 488);
    this.cockpit.addMirror(this.mirrorTarget.texture);
    this.weather = new Weather(this.scene, this.camera as THREE.PerspectiveCamera, this.cockpit, {
      sky: this.skyTexture, road: this.asphaltTexture,
    });
    this.cockpit.update(1, 0, 0, 0);
    this.watchSession();

    this.camera.position.x = this.roadCenterAt(PLAYER_CAMERA_Z) + this.busLaneOffset;
  }

  private unwatch?: () => void;

  // The frame loop stops at game over and pause, so sound is switched here.
  // Keyboard focus goes back to the game after mouse clicks.
  private watchSession(): void {
    const host = this.renderer.domElement.parentElement;
    const focus = () => window.setTimeout(() => {
      if (this.sdk.state.is("running") && !this.menu?.isOpen()) host?.focus({ preventScroll: true });
    });
    const off = this.sdk.events.on("state-change", ({ current }) => {
      if (current === "running") {
        this.menu?.wake();
        focus();
      } else {
        this.menu?.silence();
        this.weather?.mute();
      }
    });
    host?.addEventListener("pointerup", focus);
    this.unwatch = () => {
      off();
      host?.removeEventListener("pointerup", focus);
    };
  }

  // Moves the bridge and shows what belongs to the city, the desert and the river.
  private moveBridge(travel: number): void {
    this.bridge?.update(travel, (z) => this.roadCenterAt(z), (z) => this.roadHeadingAt(z));
    for (const item of this.roadside) {
      const z = item.group.position.z;
      const desert = isDesert(this.along(z));
      const kind = item.group.userData.scenery;
      const wrongPlace = kind === "palm" ? !desert : desert && (kind === "tree" || kind === "building");
      item.group.visible = !wrongPlace && !this.bridge?.covers(z);
    }
    for (const segment of this.roadSegments) {
      const sand = segment.getObjectByName("sand");
      if (sand) sand.visible = isDesert(this.along(segment.position.z));
    }
    const farDesert = isDesert(this.along(-300));
    this.ground.forEach((mesh, i) => {
      mesh.material = farDesert ? this.sandMaterial() : this.greens[i];
    });
  }

  private createGround(): void {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(420, 620),
      new THREE.MeshStandardMaterial({
        map: this.grassTexture,
        roughness: 1,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.34, -170);
    ground.receiveShadow = true;
    this.scene.add(ground);
    this.ground.push(ground);
    this.greens.push(ground.material);

    // Soft distant tree line and low terrain silhouettes.
    for (let i = 0; i < 9; i += 1) {
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(1, 24, 16),
        this.mat(i % 2 === 0 ? 0x687e63 : 0x7d8c70, 1),
      );
      hill.scale.set(26 + (i % 3) * 8, 7 + (i % 4) * 2, 18);
      hill.position.set(-110 + i * 28, -2, -245 - (i % 3) * 20);
      hill.receiveShadow = true;
      this.scene.add(hill);
      this.ground.push(hill);
      this.greens.push(hill.material as THREE.Material);
    }
  }

  private roadCenterAt(z: number): number {
    const travelPhase = this.distance * 0.00145 - z * 0.0065;
    return (
      Math.sin(travelPhase) * 2.25 +
      Math.sin(travelPhase * 0.43) * 1.15
    );
  }

  private roadHeadingAt(z: number): number {
    const before = this.roadCenterAt(z - 1);
    const after = this.roadCenterAt(z + 1);
    return Math.atan2(after - before, 2);
  }

  private sand?: THREE.MeshStandardMaterial;
  private sandPlane?: THREE.PlaneGeometry;
  private ground: THREE.Mesh[] = []; // the far ground and hills
  private greens: THREE.Material[] = [];

  // Road distance of a point at depth z.
  private along(z: number): number {
    return this.distance + PLAYER_CAMERA_Z - z;
  }

  private sandMaterial(): THREE.MeshStandardMaterial {
    this.sand ??= new THREE.MeshStandardMaterial({
      roughness: 1,
      map: this.canvasTexture(256, 256, (ctx) => {
        ctx.fillStyle = "#d8b575";
        ctx.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 5000; i += 1) {
          ctx.fillStyle = Math.random() < 0.5 ? "#c59f60" : "#e7ca8f";
          ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 1);
        }
      }, 60, 4),
    });
    return this.sand;
  }

  private createRoadSegment(index: number): THREE.Group {
    const segment = new THREE.Group();
    const asphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH, ROAD_SEGMENT_LENGTH),
      new THREE.MeshStandardMaterial({
        map: this.asphaltTexture,
        roughness: 0.82,
        bumpMap: this.asphaltTexture,
        bumpScale: 0.01,
        metalness: 0.15,
      }),
    );
    asphalt.rotation.x = -Math.PI / 2;
    asphalt.position.y = -0.1;
    asphalt.receiveShadow = true;
    segment.add(asphalt);

    // Textured shoulder strips and road edge paint.
    for (const side of [-1, 1]) {
      const shoulder = new THREE.Mesh(
        new THREE.PlaneGeometry(2.1, ROAD_SEGMENT_LENGTH),
        this.mat(0x777d78, 0.95),
      );
      shoulder.rotation.x = -Math.PI / 2;
      shoulder.position.set(side * 9.05, -0.11, 0);
      shoulder.receiveShadow = true;
      segment.add(shoulder);

      this.addBox(
        segment,
        [0.16, 0.025, ROAD_SEGMENT_LENGTH],
        [side * 7.85, -0.055, 0],
        0xf2f0df,
        0.6,
      );

      // Reflective guardrail and evenly spaced support posts.
      this.addBox(
        segment,
        [0.13, 0.16, ROAD_SEGMENT_LENGTH],
        [side * 9.9, 0.52, 0],
        0x9ba5a7,
        0.32,
        0.55,
      );
      this.addBox(segment, [0.13, 0.14, ROAD_SEGMENT_LENGTH], [side * 9.9, 0.3, 0], 0xb4bcc2, 0.3, 0.7);
      this.addBox(segment, [0.35, 0.18, ROAD_SEGMENT_LENGTH], [side * 8.25, -0.03, 0], 0xaaa89f, 0.9);
      for (let block = 0; block < 6; block += 1) {
        this.addBox(segment, [0.37, 0.19, 2], [side * 8.25, -0.02, -10 + block * 4], 0x30343a, 0.8);
      }
      for (let post = 0; post < 4; post += 1) {
        this.addBox(
          segment,
          [0.12, 0.9, 0.14],
          [side * 9.9, 0.13, -9 + post * 6],
          0x777f80,
          0.55,
          0.45,
        );
      }
    }

    // Double yellow centre line separates left-hand traffic from oncoming traffic.
    this.addBox(segment, [0.11, 0.025, ROAD_SEGMENT_LENGTH], [-0.12, -0.052, 0], 0xf1f2ee, 0.55);
    this.addBox(segment, [0.11, 0.025, ROAD_SEGMENT_LENGTH], [0.12, -0.052, 0], 0xf1f2ee, 0.55);

    // Dashed white lane separators, two lanes in each direction.
    for (const x of [-4.75, 4.75]) {
      for (let dash = 0; dash < 4; dash += 1) {
        this.addBox(
          segment,
          [0.105, 0.022, 3.2],
          [x, -0.047, -8.4 + dash * 6],
          0xe6e7e2,
          0.58,
        );
      }
    }

    // Small raised road reflectors.
    for (let reflector = 0; reflector < 5; reflector += 1) {
      const marker = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.035, 0.16),
        this.mat(0xd5d0a6, 0.32, 0.25),
      );
      marker.position.set(0, -0.035, -10 + reflector * 5);
      segment.add(marker);
    }

    this.sandPlane ??= new THREE.PlaneGeometry(420, ROAD_SEGMENT_LENGTH + 1);
    const sand = new THREE.Mesh(this.sandPlane, this.sandMaterial());
    sand.name = "sand";
    sand.rotation.x = -Math.PI / 2;
    sand.position.y = -0.2;
    sand.receiveShadow = true;
    sand.visible = false;
    segment.add(sand);

    segment.position.z = 12 + ROAD_BEHIND - index * ROAD_SEGMENT_LENGTH;
    return segment;
  }

  private createRoad(): void {
    for (let i = 0; i < ROAD_SEGMENT_COUNT; i += 1) {
      const segment = this.createRoadSegment(i);
      segment.position.x = this.roadCenterAt(segment.position.z);
      segment.rotation.y = this.roadHeadingAt(segment.position.z);
      this.scene.add(segment);
      this.roadSegments.push(segment);
    }
  }

  private createTree(kind?: number): THREE.Group {
    // [width / height of the cropped picture, height in metres]
    const shapes = [[0.93, 0.79, 0.86, 1.65, 0.54], [7, 6.5, 6, 5.5, 9]];
    if (!this.foliage.length) {
      for (let i = 1; i <= 5; i += 1) {
        this.foliage.push(new THREE.MeshStandardMaterial({
          map: loadTexture(`tree${i}.png`), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1,
        }));
      }
    }
    const index = kind ?? Math.floor(Math.random() * 5);
    const height = shapes[1][index] * (0.85 + Math.random() * 0.3);
    const tree = new THREE.Group();
    for (let k = 0; k < 2; k += 1) {
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(height * shapes[0][index], height), this.foliage[index],
      );
      card.position.y = height / 2 - 0.3;
      card.rotation.y = (k * Math.PI) / 2;
      tree.add(card);
    }
    return tree;
  }

  private createBuilding(index: number): THREE.Group {
    if (!this.facades.length) {
      for (const n of [1, 2]) {
        for (const face of ["front", "side"]) {
          this.facades.push(new THREE.MeshStandardMaterial({
            map: loadTexture(`building${n}_${face}.jpg`), roughness: 0.85,
          }));
        }
      }
    }
    // Long front faces the road; the narrow side faces the approaching bus.
    const type = Math.floor(index / 2) % 2;
    const height = type ? 13 : 9;
    const length = height * (type ? 1 : 1.78);
    const depth = height * 0.67;
    const front = this.facades[type * 2];
    const side = this.facades[type * 2 + 1];
    const roof = this.mat(0x8d8a82, 0.9);
    const building = new THREE.Group();
    const block = new THREE.Mesh(
      new THREE.BoxGeometry(depth, height, length), [front, front, roof, roof, side, side],
    );
    block.position.y = height / 2 - 0.3;
    block.castShadow = true;
    building.add(block);
    return building;
  }

  private createStreetLamp(): THREE.Group {
    const lamp = new THREE.Group();
    const metal = this.mat(0x4b5559, 0.38, 0.62);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.09, 7.8, 12),
      metal,
    );
    pole.position.y = 3.9;
    pole.castShadow = true;
    lamp.add(pole);

    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 1.8, 10),
      metal,
    );
    arm.rotation.z = Math.PI / 2;
    arm.position.set(-0.72, 7.55, 0);
    lamp.add(arm);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.16, 0.38),
      this.mat(0x333d40, 0.38, 0.4),
    );
    head.position.set(-1.52, 7.45, 0);
    lamp.add(head);

    const glow = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.035, 0.25),
      new THREE.MeshBasicMaterial({ color: 0xffe5a8 }),
    );
    glow.position.set(-1.52, 7.35, 0);
    lamp.add(glow);

    return lamp;
  }

  private createRoadSign(): THREE.Group {
    const sign = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.045, 0.055, 3.4, 10),
      this.mat(0x707a7c, 0.45, 0.5),
    );
    pole.position.y = 1.7;
    sign.add(pole);

    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.92, 0.12),
      this.mat(0x246044, 0.5, 0.12),
    );
    board.position.set(0, 3.35, 0);
    board.castShadow = true;
    sign.add(board);

    const inset = new THREE.Mesh(
      new THREE.PlaneGeometry(1.34, 0.7),
      new THREE.MeshBasicMaterial({ color: 0xdce9d9 }),
    );
    inset.position.set(0, 3.35, 0.07);
    sign.add(inset);

    // Simple route arrows and lane lines.
    const arrow = new THREE.Mesh(
      new THREE.ConeGeometry(0.15, 0.34, 3),
      new THREE.MeshBasicMaterial({ color: 0x286044 }),
    );
    arrow.rotation.z = -Math.PI / 2;
    arrow.position.set(-0.34, 3.35, 0.09);
    sign.add(arrow);

    return sign;
  }

  private createRoadside(): void {
    // Trees close to the verge, then larger buildings farther from the road.
    for (let i = 0; i < 30; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const group = this.createTree();
      const offset = side * (11.4 + (i % 3) * 1.7);
      const z = -18 - i * 13.5;
      group.position.set(this.roadCenterAt(z) + offset, 0, z);
      this.scene.add(group);
      group.userData.scenery = "tree";
      this.roadside.push({ group, sideOffset: offset, initialZ: z });
    }

    // A few coconut palms, shown only in the desert.
    for (let i = 0; i < 6; i += 1) {
      const group = this.createTree(4);
      const offset = (i % 2 === 0 ? -1 : 1) * (12 + (i % 3) * 2);
      const z = -30 - i * 92;
      group.userData.scenery = "palm";
      group.position.set(this.roadCenterAt(z) + offset, 0, z);
      this.scene.add(group);
      this.roadside.push({ group, sideOffset: offset, initialZ: z });
    }

    for (let i = 0; i < 16; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const group = this.createBuilding(i);
      group.userData.scenery = "building";
      const offset = side * (24 + (i % 4) * 4.5);
      const z = -34 - i * 25;
      group.position.set(this.roadCenterAt(z) + offset, 0, z);
      this.scene.add(group);
      this.roadside.push({ group, sideOffset: offset, initialZ: z });
    }

    for (let i = 0; i < 18; i += 1) {
      const side = i % 2 === 0 ? -1 : 1;
      const group = this.createStreetLamp();
      const offset = side * 8.5;
      const z = -16 - i * 23;
      group.position.set(this.roadCenterAt(z) + offset, 0, z);
      this.scene.add(group);
      this.roadside.push({ group, sideOffset: offset, initialZ: z });
    }

    for (let i = 0; i < 7; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const group = this.createRoadSign();
      const offset = side * 8.3;
      const z = -65 - i * 62;
      group.position.set(this.roadCenterAt(z) + offset, 0, z);
      this.scene.add(group);
      this.roadside.push({ group, sideOffset: offset, initialZ: z });
    }
  }

  private createVehicle(kind: TrafficKind, _color: number): THREE.Group {
    return createModelVehicle(kind);
  }

  private addTrafficForScore(): void {
    const wanted = 7 + Math.min(9, Math.floor(this.points / 600));
    if (this.traffic.length >= wanted) return;
    const lane = [-6.3, -2.35, 2.35, 6.3][Math.floor(Math.random() * 4)];
    const z = PLAYER_CAMERA_Z - 190 - Math.random() * 90;
    if (this.traffic.some((v) => v.laneOffset === lane && Math.abs(v.group.position.z - z) < 25)) return;
    const kind = (["sedan", "van", "minibus"] as const)[Math.floor(Math.random() * 3)];
    const colors = [0xb3261e, 0xeeeeea, 0x1d4e89, 0x20242a, 0xd9a21b, 0x2f7d4f];
    const group = this.createVehicle(kind, colors[Math.floor(Math.random() * colors.length)]);
    group.position.set(this.roadCenterAt(z) + lane, 0, z);
    this.scene.add(group);
    this.traffic.push({
      group, kind, homeLane: lane, laneOffset: lane, direction: "same",
      cruiseSpeed: 8 + Math.random() * 9, passed: false,
    });
  }

  private createTraffic(): void {
    const specs: Array<{
      lane: number;
      direction: TrafficDirection;
      z: number;
      speed: number;
      kind: TrafficKind;
      color: number;
    }> = [
      { lane: PLAYER_LANE_OFFSET, direction: "same", z: -68, speed: 11, kind: "sedan", color: 0xc8493f },
      { lane: PLAYER_LANE_OFFSET, direction: "same", z: -148, speed: 15, kind: "van", color: 0xe3e0d5 },
      { lane: PLAYER_LANE_OFFSET, direction: "same", z: -255, speed: 10, kind: "minibus", color: 0x347f72 },
      { lane: 2.35, direction: "same", z: 30, speed: 14, kind: "sedan", color: 0x3e79a7 },
      { lane: 2.35, direction: "same", z: 72, speed: 17, kind: "van", color: 0xd7b34f },
      { kind: "rickshaw" as const, color: 0, lane: -6.3, direction: "same" as const, z: -30, speed: 3 },
      { kind: "rickshaw" as const, color: 0, lane: 6.3, direction: "same" as const, z: -140, speed: 2.5 },
    ];

    specs.forEach((spec) => {
      const group = this.createVehicle(spec.kind, spec.color);
      group.position.set(
        this.roadCenterAt(spec.z) + spec.lane,
        0,
        spec.z,
      );
      if (spec.direction === "oncoming") {
        group.rotation.y = Math.PI + this.roadHeadingAt(spec.z);
      } else {
        group.rotation.y = this.roadHeadingAt(spec.z);
      }
      this.scene.add(group);
      this.traffic.push({
        group,
        laneOffset: spec.lane,
        homeLane: spec.lane,
        direction: spec.direction,
        kind: spec.kind,
        cruiseSpeed: spec.speed,
        passed: false,
      });
    });
  }

  public update(delta: number, input: { x: number; y: number }): void {
    this.menu?.update(this.renderer.domElement, this.speed, this.points);
    this.weather?.setAudible(!this.finished && !this.menu?.paused && this.menu?.sound !== false);
    if (this.finished || this.menu?.paused) return;

    const dt = Math.min(Math.max(delta, 0), 0.04);
    this.elapsed += dt;

    // Pedals ease in and out instead of switching on and off.
    const gas = THREE.MathUtils.clamp(-input.y, 0, 1);
    const stop = THREE.MathUtils.clamp(input.y, 0, 1);
    this.throttle = THREE.MathUtils.damp(this.throttle, gas, gas > this.throttle ? 3.2 : 7, dt);
    this.brake = THREE.MathUtils.damp(this.brake, stop, stop > this.brake ? 5 : 10, dt);
    this.speed += this.throttle * 9.2 * (1 - this.speed / 48) * dt;
    this.speed -= this.brake * 20 * dt;
    this.speed -= (0.3 + this.speed * 0.012) * dt;
    this.speed = THREE.MathUtils.clamp(this.speed, 0, 36);

    // Steering: joystick dead zone, fine control near centre, quick self-centring,
    // and a little less lock at high speed.
    const raw = THREE.MathUtils.clamp(input.x, -1, 1);
    const shaped = Math.abs(raw) < 0.06 ? 0 : Math.sign(raw) * Math.pow(Math.abs(raw), 1.4);
    const target = shaped * (1 - 0.3 * (this.speed / 36));
    const returning = Math.abs(target) < Math.abs(this.steering);
    this.steering = THREE.MathUtils.damp(this.steering, target, returning ? 7 : 4.5, dt);

    // No sideways sliding when the bus is standing still.
    const grip = Math.min(this.speed / 7, 1);
    this.lateralVelocity = THREE.MathUtils.damp(
      this.lateralVelocity, this.steering * grip * (2.4 + this.speed * 0.13), 6, dt,
    );
    this.busLaneOffset += this.lateralVelocity * dt;
    this.busLaneOffset = THREE.MathUtils.clamp(this.busLaneOffset, -6.25, 6.25);

    const travel = this.speed * dt;
    this.distance += travel;

    // Scroll the road and keep every segment tangent to the same smooth curve.
    for (const segment of this.roadSegments) {
      segment.position.z += travel;
      if (segment.position.z > 20 + ROAD_BEHIND) {
        segment.position.z -= ROAD_TOTAL_LENGTH;
      }
      segment.position.x = this.roadCenterAt(segment.position.z);
      segment.rotation.y = this.roadHeadingAt(segment.position.z);
    }

    // Move traffic in its own direction. The player can pass slower traffic
    // by steering into the opposite lane when it is clear.
    this.addTrafficForScore();
    for (const vehicle of this.traffic) {
      const relativeSpeed =
        vehicle.direction === "same"
          ? this.speed - vehicle.cruiseSpeed
          : this.speed + vehicle.cruiseSpeed;

      vehicle.group.position.z += relativeSpeed * dt;

      const offset = vehicle.group.position.z - PLAYER_CAMERA_Z;
      if (vehicle.kind === "rickshaw" && offset > 15 && this.speed > vehicle.cruiseSpeed) {
        // Comes back after a random gap, in any of the four lanes.
        vehicle.group.position.z = PLAYER_CAMERA_Z - 80 - Math.random() * 220;
        vehicle.homeLane = [-6.3, -2.35, 2.35, 6.3][Math.floor(Math.random() * 4)];
        vehicle.laneOffset = vehicle.homeLane;
        vehicle.passed = false;
      } else
      if (offset > 90 && this.speed > vehicle.cruiseSpeed) {
        // Left behind by the bus: reuse it far ahead.
        vehicle.group.position.z = PLAYER_CAMERA_Z - 180 - Math.random() * 125;
        vehicle.laneOffset = vehicle.homeLane;
        vehicle.passed = false;
      } else if (offset < -260 && this.speed < vehicle.cruiseSpeed) {
        // Drove out of sight ahead: it comes back from behind in the overtaking lane.
        vehicle.group.position.z = PLAYER_CAMERA_Z + 35 + Math.random() * 60;
        vehicle.laneOffset = vehicle.kind === "rickshaw" ? vehicle.homeLane : 2.35;
        vehicle.passed = true;
      }

      // No rickshaws or auto rickshaws in the desert. They are switched while
      // out of sight, so none appears or vanishes close to the bus.
      const model = vehicle.group.userData.model;
      if (model === "rickshaw" || model === "auto-rickshaw") {
        const z = vehicle.group.position.z;
        const ahead = PLAYER_CAMERA_Z - z;
        if (ahead > 150 || ahead < -10) vehicle.group.visible = !isDesert(this.along(z), 170);
        if (isDesert(this.along(z))) vehicle.group.visible = false;
        if (!vehicle.group.visible) continue;
      }

      if (vehicle.kind === "rickshaw") {
        vehicle.group.position.y = Math.abs(Math.sin(this.elapsed * 5)) * 0.025;
      }

      // A car behind waits instead of driving through the bus.
      const behind = vehicle.group.position.z - PLAYER_CAMERA_Z;
      if (
        this.speed < vehicle.cruiseSpeed && behind > 0 && behind < 14 &&
        behind - relativeSpeed * dt >= 12 &&
        Math.abs(vehicle.laneOffset - this.busLaneOffset) < 2
      ) {
        vehicle.group.position.z = PLAYER_CAMERA_Z + 12;
      }
      if (behind < -8) vehicle.passed = false;

      // Keep a gap to the vehicle ahead in the same lane.
      for (const other of this.traffic) {
        const gap = vehicle.group.position.z - other.group.position.z;
        if (other !== vehicle && other.group.visible && other.laneOffset === vehicle.laneOffset && gap >= 0 && gap < 8) {
          if (other.kind === "rickshaw" && vehicle.kind !== "rickshaw" && vehicle.group.position.z < PLAYER_CAMERA_Z - 60) {
            vehicle.laneOffset += vehicle.laneOffset > 0 ? -3.95 : 3.95;
          } else {
            vehicle.group.position.z = other.group.position.z + 8;
          }
        }
      }

      vehicle.group.position.x =
        this.roadCenterAt(vehicle.group.position.z) + vehicle.laneOffset;

      const heading = this.roadHeadingAt(vehicle.group.position.z);
      vehicle.group.rotation.y =
        heading + (vehicle.direction === "oncoming" ? Math.PI : 0);

      const longitudinalGap = Math.abs(
        vehicle.group.position.z - PLAYER_CAMERA_Z,
      );
      const playerWorldX =
        this.roadCenterAt(PLAYER_CAMERA_Z) + this.busLaneOffset;
      const lateralGap = Math.abs(vehicle.group.position.x - playerWorldX);

      if (
        longitudinalGap < (vehicle.kind === "minibus" ? 4.1 : 3.35) &&
        lateralGap < (vehicle.kind === "minibus" ? 1.9 : 1.55) &&
        this.speed > 4
      ) {
        this.finished = true;
        this.menu?.save();
        this.menu?.silence();
        this.finishGame();
        return;
      }

      if (
        vehicle.direction === "same" &&
        !vehicle.passed &&
        vehicle.group.position.z > PLAYER_CAMERA_Z + 3.5
      ) {
        vehicle.passed = true;
        this.award(30);
      }
    }

    // Trees, lamps, signs and buildings track the changing road direction.
    for (const item of this.roadside) {
      item.group.position.z += travel;
      if (item.group.position.z > ROAD_BEHIND) {
        item.group.position.z -= 550;
      }
      item.group.position.x =
        this.roadCenterAt(item.group.position.z) + item.sideOffset;
      item.group.rotation.y = this.roadHeadingAt(item.group.position.z);
    }

    this.moveBridge(travel);

    const roadX = this.roadCenterAt(PLAYER_CAMERA_Z);
    this.camera.position.x = THREE.MathUtils.damp(
      this.camera.position.x,
      roadX + this.busLaneOffset,
      18,
      dt,
    );
    this.camera.position.y =
      3 + Math.sin(this.elapsed * 9) * 0.006 * Math.min(this.speed / 20, 1);
    this.camera.rotation.x = -0.21 - (this.throttle - this.brake) * 0.006;
    this.camera.rotation.y = THREE.MathUtils.damp(
      this.camera.rotation.y, this.roadHeadingAt(PLAYER_CAMERA_Z - 14) * 0.5 - this.steering * 0.04, 5, dt,
    );
    this.camera.rotation.z = THREE.MathUtils.damp(this.camera.rotation.z, this.steering * grip * 0.012, 5, dt);
    this.cockpit?.update(dt, this.elapsed, this.steering, this.speed, this.throttle, this.brake);

    // Live rear view, refreshed every other frame to save performance.
    this.frame += 1;
    if (this.mirrorTarget && this.frame % 2 === 0) {
      this.mirrorCamera.position.set(this.camera.position.x - 1.8, 2.8, PLAYER_CAMERA_Z - 1);
      // Aim along the road, so it stays in view on bends.
      const back = PLAYER_CAMERA_Z + 28;
      const bend = this.roadCenterAt(back) - this.roadCenterAt(PLAYER_CAMERA_Z);
      this.mirrorCamera.lookAt(this.camera.position.x - 0.5 + bend, 1.4, back);
      this.renderer.setRenderTarget(this.mirrorTarget);
      this.renderer.render(this.scene, this.mirrorCamera);
      this.renderer.setRenderTarget(null);
    }

    this.weather?.update(dt, this.points, isDesert(this.along(PLAYER_CAMERA_Z), 250));

    if (travel > 0.02) {
      this.award(Math.max(1, Math.floor(travel * 0.12)));
    }
  }

  private award(value: number): void {
    this.points += value;
    this.addScore(value);
  }

  public reset(): void {
    this.points = 0;
    for (const extra of this.traffic.splice(7)) this.scene.remove(extra.group);
    this.speed = 0;
    this.steering = 0;
    this.lateralVelocity = 0;
    this.busLaneOffset = PLAYER_LANE_OFFSET;
    this.distance = 0;
    this.elapsed = 0;
    this.finished = false;
    this.throttle = 0;
    this.brake = 0;

    this.camera.position.set(
      this.roadCenterAt(PLAYER_CAMERA_Z) + this.busLaneOffset, 3, PLAYER_CAMERA_Z,
    );
    this.camera.rotation.set(-0.21, 0, 0);
    this.cockpit?.update(1, 0, 0, 0);

    this.roadSegments.forEach((segment, index) => {
      segment.position.z = 12 + ROAD_BEHIND - index * ROAD_SEGMENT_LENGTH;
      segment.position.x = this.roadCenterAt(segment.position.z);
      segment.rotation.set(0, this.roadHeadingAt(segment.position.z), 0);
    });

    const trafficStarts = [-68, -148, -255, 30, 72, -30, -140];
    this.traffic.forEach((vehicle, index) => {
      vehicle.group.position.z = trafficStarts[index] ?? -140;
      vehicle.group.visible = true;
      vehicle.laneOffset = vehicle.homeLane;
      vehicle.group.position.x =
        this.roadCenterAt(vehicle.group.position.z) + vehicle.laneOffset;
      vehicle.passed = vehicle.group.position.z > PLAYER_CAMERA_Z;
    });

    this.roadside.forEach((item) => {
      item.group.position.z = item.initialZ;
      item.group.position.x =
        this.roadCenterAt(item.group.position.z) + item.sideOffset;
      item.group.rotation.y = this.roadHeadingAt(item.group.position.z);
    });
      this.bridge?.reset();
    this.moveBridge(0);
  }

  protected destroyGame(): void {
    this.finished = true;
    this.unwatch?.();
    this.traffic = [];
    this.roadside = [];
    this.roadSegments = [];
    this.weather?.dispose();
    this.cockpit?.dispose();
    clearModelCache();
    this.menu?.dispose();
    for (const material of [...this.foliage, ...this.facades]) {
      material.map?.dispose();
      material.dispose();
    }
    this.mirrorTarget?.dispose();
    this.environment?.dispose();
    this.roughnessTexture?.dispose();

    this.asphaltTexture?.dispose();
    this.grassTexture?.dispose();
    this.skyTexture?.dispose();
  }
}
