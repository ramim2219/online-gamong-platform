import * as THREE from "three";

// Real lit 3D controls, placed using the same 1920x1080 coordinates as the cockpit.
export function createControls(camera: THREE.PerspectiveCamera, k: number) {
  const root = new THREE.Group();
  camera.add(root);
  const make = (color: number, roughness: number, metalness = 0.1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, transparent: true });
  const leather = make(0x17191d, 0.55);
  const chrome = make(0xc7ced6, 0.22, 0.9);
  const plastic = make(0x2a2e34, 0.45, 0.25);

  const add = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x * k, y * k, z * k);
    mesh.renderOrder = 120;
    parent.add(mesh);
    return mesh;
  };
  const anchors: { group: THREE.Group; x: number }[] = [];
  const anchor = (px: number, py: number) => {
    const group = new THREE.Group();
    group.position.set((px - 960) * k, (540 - py) * k, -1);
    anchors.push({ group, x: group.position.x });
    root.add(group);
    return group;
  };
  const torus = (r: number, t: number) => new THREE.TorusGeometry(r * k, t * k, 20, 80);
  const cylinder = (r: number, h: number) => new THREE.CylinderGeometry(r * k, r * k, h * k, 40);
  const block = (w: number, h: number, d: number) => new THREE.BoxGeometry(w * k, h * k, d * k);

  // Steering wheel, tilted like a coach wheel
  const tilt = anchor(890, 955);
  tilt.rotation.x = -0.55;
  const wheel = new THREE.Group();
  tilt.add(wheel);
  add(wheel, torus(250, 27), leather);
  add(wheel, torus(222, 4), chrome);
  for (const angle of [0.1, Math.PI - 0.1, -Math.PI / 2]) {
    const spoke = add(wheel, block(235, 58, 26), plastic, Math.cos(angle) * 122, Math.sin(angle) * 122, -8);
    spoke.rotation.z = angle;
  }
  const boss = new THREE.Shape(
    [[-120, 62], [120, 62], [92, -45], [48, -235], [-48, -235], [-92, -45]].map(([x, y]) => new THREE.Vector2(x * k, y * k)),
  );
  add(wheel, new THREE.ExtrudeGeometry(boss, {
    depth: 30 * k, bevelSize: 14 * k, bevelThickness: 12 * k, bevelSegments: 5,
  }), leather, 0, 0, -20);
  for (const side of [-1, 1]) add(wheel, block(82, 74, 30), plastic, side * 150, 4, -8);
  add(wheel, torus(34, 6), chrome, 0, 0, 34);
  for (const side of [-1, 1])
    for (let i = 0; i < 3; i += 1) add(wheel, cylinder(11, 20), chrome, side * (125 + i * 30), 4, 12).rotation.x = Math.PI / 2;
  add(tilt, cylinder(48, 260), plastic, 0, 0, -150).rotation.x = Math.PI / 2;

  // Raised dial bezels and vents
  for (const x of [768, 990]) add(anchor(x, 740), torus(72, 8), chrome);
  for (const x of [351, 1536]) {
    const vent = anchor(x, 855);
    for (let i = -3; i <= 3; i += 1) add(vent, block(54, 8, 18), chrome, 0, i * 22, 0).rotation.x = 0.5;
  }

  const pedal = (px: number, w: number) => {
    const hinge = anchor(px, 1050);
    add(hinge, block(w, 130, 30), chrome, 0, 68, 0);
    for (let i = 0; i < 5; i += 1) add(hinge, block(w - 14, 9, 14), leather, 0, 24 + i * 24, 20);
    hinge.rotation.x = -0.35;
    return hinge;
  };
  const brake = pedal(1228, 90);
  const gas = pedal(1324, 58);

  const gear = anchor(1750, 1050);
  add(gear, cylinder(12, 150), chrome, 0, 75);
  add(gear, new THREE.SphereGeometry(45 * k, 32, 20), leather, 0, 170);

  return {
    update(sx: number, steering: number, speed: number, throttle: number, braking: number) {
      for (const item of anchors) item.group.position.x = item.x * sx;
      wheel.rotation.z = -steering * 1.7;
      brake.rotation.x = -0.35 - braking * 0.4;
      gas.rotation.x = -0.35 - throttle * 0.4;
      gear.rotation.x = speed > 0.1 ? -0.3 : 0.1;
    },
    dispose() {
      root.traverse((item) => {
        if (item instanceof THREE.Mesh) item.geometry.dispose();
      });
      for (const material of [leather, chrome, plastic]) material.dispose();
      root.removeFromParent();
    },
  };
}
