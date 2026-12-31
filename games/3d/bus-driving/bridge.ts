import * as THREE from "three";

// A steel bridge over a river. It comes towards the bus, then returns far ahead.
const PIECE = 24;
const COUNT = 12;
const LENGTH = PIECE * COUNT;
const FIRST = -70; // near end of the bridge when a game starts
const REPEAT = 4500; // road between one bridge and the next

export class Bridge {
  private near = FIRST;
  private pieces: THREE.Group[] = [];
  private water: THREE.Mesh;
  private skipped = false; // a bridge that would fall in the desert

  constructor(scene: THREE.Scene) {
    const paint = new THREE.MeshStandardMaterial({ color: 0xb5402c, roughness: 0.55, metalness: 0.35 });
    const stone = new THREE.MeshStandardMaterial({ color: 0x9a9a92, roughness: 0.9 });
    const unit = new THREE.BoxGeometry(1, 1, 1);

    for (let i = 0; i < COUNT; i += 1) {
      const piece = new THREE.Group();
      const box = (material: THREE.Material, size: number[], at: number[], tilt = 0) => {
        const mesh = new THREE.Mesh(unit, material);
        mesh.scale.set(size[0], size[1], size[2]);
        mesh.position.set(at[0], at[1], at[2]);
        mesh.rotation.x = tilt;
        piece.add(mesh);
      };
      const slope = Math.atan2(8, PIECE / 2);
      for (const side of [-1, 1]) {
        const x = side * 10.4;
        box(stone, [1, 0.5, PIECE], [x, 0, 0]); // deck edge
        box(paint, [0.45, 0.45, PIECE], [x, 8.3, 0]); // top beam
        box(paint, [0.45, 8.3, 0.45], [x, 4.15, -PIECE / 2]); // upright
        for (const half of [-1, 1]) {
          const long = Math.hypot(PIECE / 2, 8);
          box(paint, [0.3, 0.3, long], [x, 4.2, (half * PIECE) / 4], half * slope); // diagonal
        }
      }
      box(paint, [21.2, 0.4, 0.4], [0, 8.3, -PIECE / 2]); // overhead beam
      box(stone, [19, 2.4, 2.4], [0, -1.4, 0]); // pier in the river
      scene.add(piece);
      this.pieces.push(piece);
    }

    this.water = new THREE.Mesh(
      new THREE.PlaneGeometry(420, LENGTH - 8),
      new THREE.MeshStandardMaterial({ color: 0x2f6f8f, roughness: 0.3, metalness: 0.1 }),
    );
    this.water.rotation.x = -Math.PI / 2;
    scene.add(this.water);
  }

  // True where the river is, so trees, lamps and buildings can be hidden.
  covers(z: number): boolean {
    return !this.skipped && z < this.near + 6 && z > this.near - LENGTH - 6;
  }

  reset(): void {
    this.near = FIRST;
    this.skipped = false;
  }

  // Depth of the far end while the bridge is in sight, otherwise null.
  farEnd(): number | null {
    return !this.skipped && this.near > -460 ? this.near - LENGTH : null;
  }

  update(
    travel: number,
    centerAt: (z: number) => number,
    headingAt: (z: number) => number,
    desertAt: (z: number) => boolean,
  ): void {
    this.near += travel;
    if (this.near - LENGTH > 130) this.near -= LENGTH + REPEAT;
    // Decided while still out of sight.
    if (this.near < -460) this.skipped = desertAt(this.near);
    this.pieces.forEach((piece, i) => {
      const z = this.near - (i + 0.5) * PIECE;
      piece.position.set(centerAt(z), 0, z);
      piece.rotation.y = headingAt(z);
      piece.visible = !this.skipped && z > -460 && z < 160;
    });
    // Just above the grass and below the road.
    this.water.position.set(0, -0.22, this.near - LENGTH / 2);
    this.water.visible = !this.skipped && this.near > -500;
  }
}
