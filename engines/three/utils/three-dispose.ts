
import * as THREE from "three";

export function disposeThreeScene(
  scene: THREE.Scene
): void {
  const geometries =
    new Set<THREE.BufferGeometry>();

  const materials =
    new Set<THREE.Material>();

  const textures =
    new Set<THREE.Texture>();

  const visited =
    new WeakSet<object>();

  function collectTextures(
    value: unknown
  ): void {
    if (value instanceof THREE.Texture) {
      textures.add(value);
      return;
    }

    if (
      value === null ||
      typeof value !== "object"
    ) {
      return;
    }

    if (visited.has(value)) return;

    visited.add(value);

    if (Array.isArray(value)) {
      value.forEach(collectTextures);
      return;
    }

    const prototype =
      Object.getPrototypeOf(value);

    if (
      prototype === Object.prototype ||
      prototype === null
    ) {
      Object.values(value).forEach(
        collectTextures
      );
    }
  }

  scene.traverse((object) => {
    if (
      object instanceof THREE.Mesh ||
      object instanceof THREE.Line ||
      object instanceof THREE.Points
    ) {
      geometries.add(object.geometry);

      const objectMaterials =
        Array.isArray(object.material)
          ? object.material
          : [object.material];

      for (const material of objectMaterials) {
        materials.add(material);

        Object.values(material).forEach(
          collectTextures
        );
      }
    }
  });

  if (
    scene.background instanceof THREE.Texture
  ) {
    textures.add(scene.background);
  }

  if (
    scene.environment instanceof THREE.Texture
  ) {
    textures.add(scene.environment);
  }

  textures.forEach((texture) => {
    texture.dispose();
  });

  materials.forEach((material) => {
    material.dispose();
  });

  geometries.forEach((geometry) => {
    geometry.dispose();
  });

  scene.background = null;

  scene.environment = null;

  scene.clear();
}
