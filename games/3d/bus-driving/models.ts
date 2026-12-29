import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

const ROOT = "/games/bus-driving-3d/";

export function loadTexture(file: string, repeatX = 1, repeatY = 1) {
  const map = new THREE.TextureLoader().load(ROOT + file);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  return map;
}

// Model file and length in metres. All models are authored facing +Z.
const VEHICLES = {
  sedan: [["sedan", 4.3], ["suv", 4.4], ["auto-rickshaw", 2.8]],
  van: [["van", 4.9]],
  rickshaw: [["rickshaw", 2.6]],
  minibus: [["bus", 7.5], ["truck", 6.2]],
} as const;

const loader = new GLTFLoader();
const cache = new Map<string, Promise<THREE.Group>>();
let counter = 0;

// Returns at once; the model appears inside the group when its file has loaded.
export function createModelVehicle(kind: keyof typeof VEHICLES) {
  const choices = VEHICLES[kind];
  const [name, length] = choices[counter++ % choices.length];
  const holder = new THREE.Group();
  holder.userData.model = name;
  let model = cache.get(name);
  if (!model) {
    model = loader.loadAsync(`${ROOT}models/${name}.glb`).then(({ scene }) => {
      scene.rotation.y = Math.PI;
      const box = new THREE.Box3().setFromObject(scene);
      const scale = length / (box.max.z - box.min.z);
      const center = box.getCenter(new THREE.Vector3());
      scene.scale.setScalar(scale);
      scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh) item.castShadow = true;
      });
      const wrapper = new THREE.Group();
      wrapper.add(scene);
      return wrapper;
    });
    cache.set(name, model);
  }
  model
    .then((source) => holder.add(source.clone(true)))
    .catch((error) => console.error(`Vehicle model ${name} failed to load`, error));
  return holder;
}

// A rebuilt game must not reuse geometry that was disposed with the old scene.
export function clearModelCache() {
  cache.clear();
}
