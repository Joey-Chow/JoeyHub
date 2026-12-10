import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function loadMountains(scene) {
  const loader = new GLTFLoader();
  const modelSets = [
    ['snowy-mountain-peak.glb', [
      { position: [-39, 3.2, -89], width: 67, rotation: .28, verticalScale: .69 },
      { position: [4, 3.1, -97], width: 61, rotation: -1.13, verticalScale: .65 },
      { position: [-79, 2.9, -91], width: 59, rotation: 1.20, verticalScale: .71 },
      { position: [44, 3, -101], width: 63, rotation: .57, verticalScale: .68 },
      { position: [-108, 3.2, -112], width: 61, rotation: -.72, verticalScale: .70 },
      { position: [-61, 4.5, -127], width: 75, rotation: 2.27, verticalScale: .77 },
      { position: [-16, 4.4, -135], width: 78, rotation: .88, verticalScale: .81 },
      { position: [28, 4.5, -139], width: 72, rotation: -2.12, verticalScale: .78 },
      { position: [77, 4.1, -132], width: 69, rotation: 1.67, verticalScale: .73 },
    ], false],
  ];

  async function placeModels([file, placements, shadows = true]) {
    const { scene: model } = await loader.loadAsync(new URL('../../assets/' + file, import.meta.url).href);
    const bounds = new THREE.Box3().setFromObject(model);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    model.traverse(object => {
      if (!object.isMesh) return;
      object.castShadow = shadows;
      object.receiveShadow = shadows;
    });
    model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));

    for (const { position, width, rotation, verticalScale = 1 } of placements) {
      const anchor = new THREE.Group();
      const scale = width / size.x;
      anchor.position.set(...position);
      anchor.rotation.y = rotation;
      anchor.scale.set(scale, scale * verticalScale, scale);
      anchor.add(model.clone());
      scene.add(anchor);
    }
  }

  return Promise.allSettled(modelSets.map(placeModels));
}
