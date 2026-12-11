import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

const directory = new URL("../../assets/tree/inside/", import.meta.url);

export function loadGardenTrees(estate, garden) {
  const loader = new GLTFLoader();
  const plantings = new Map();
  garden.forEach((tree, index) => {
    if (!plantings.has(tree.file)) plantings.set(tree.file, []);
    plantings.get(tree.file).push({ ...tree, rotation: index * 2.399 });
  });
  return Promise.allSettled(
    Array.from(plantings, async ([file, trees]) => {
      try {
        const { scene: model } = await loader.loadAsync(
          new URL(file, directory).href,
        );
        placeGarden(estate, model, trees);
      } catch (error) {
        throw new Error(file, { cause: error });
      }
    }),
  );
}

function placeGarden(estate, source, trees) {
  const bounds = new THREE.Box3().setFromObject(source, true);
  const height = bounds.max.y - bounds.min.y;
  const center = bounds.getCenter(new THREE.Vector3());
  const point = new THREE.Vector3();
  const base = new THREE.Box3();
  const byMaterial = new Map();
  // Some assets contain a mesh per leaf or blossom. Merge each material into one draw.
  source.traverse((part) => {
    if (!part.isMesh) return;
    const geometry = part.geometry.clone().applyMatrix4(part.matrixWorld);
    const positions = geometry.getAttribute("position");
    for (let index = 0; index < positions.count; index++) {
      point.fromBufferAttribute(positions, index);
      if (point.y <= bounds.min.y + 0.035 * height) base.expandByPoint(point);
    }
    if (!byMaterial.has(part.material)) byMaterial.set(part.material, []);
    byMaterial.get(part.material).push(geometry);
  });
  if (!base.isEmpty()) base.getCenter(center);
  center.y = bounds.min.y;
  const radiusX = Math.max(bounds.max.x - center.x, center.x - bounds.min.x);
  const radiusZ = Math.max(bounds.max.z - center.z, center.z - bounds.min.z);
  const diameter = 2 * Math.hypot(radiusX, radiusZ);

  const model = new THREE.Group();
  for (const [original, geometries] of byMaterial) {
    const material = original.clone();
    if (material.transparent) {
      material.transparent = false;
      material.depthWrite = true;
      material.alphaTest = 0.35;
    }
    const geometry =
      geometries.length === 1 ? geometries[0] : mergeGeometries(geometries);
    geometry.translate(-center.x, -center.y, -center.z);
    const part = new THREE.Mesh(geometry, material);
    part.castShadow = part.receiveShadow = true;
    model.add(part);
  }

  for (const {
    name,
    x,
    y,
    z,
    height: desiredHeight,
    spread,
    rotation,
    tallerCanopy,
  } of trees) {
    const tree = model.clone();
    tree.name = name;
    tree.position.set(x, y - 0.035, z);
    tree.rotation.y = rotation;
    const verticalScale = desiredHeight / height;
    const horizontalScale = Math.min(verticalScale, spread / diameter);
    // The maples have a naturally wide asset. Set height independently of their footprint.
    tree.scale.set(
      horizontalScale,
      tallerCanopy ? verticalScale : horizontalScale,
      horizontalScale,
    );
    estate.add(tree);
  }
}
