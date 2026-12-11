import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function loadMountains(scene) {
  const url = new URL('../../assets/mountain_glacier.glb', import.meta.url);
  return Promise.allSettled([new GLTFLoader().loadAsync(url.href).then(({ scene: model }) => {
    const bounds = new THREE.Box3().setFromObject(model, true);
    const center = bounds.getCenter(new THREE.Vector3());
    model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));

    // Keep the entire glacier terrain behind the coastal forest.
    const glacier = new THREE.Group();
    glacier.name = 'Mountain Glacier';
    glacier.position.set(-16, 2.5, -193);
    glacier.rotation.y = -.1;
    glacier.scale.set(.69, .95, .55);
    glacier.add(model);
    scene.add(glacier);
  })]);
}
