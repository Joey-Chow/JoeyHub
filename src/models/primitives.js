import * as THREE from 'three';

const boxGeometry = new THREE.BoxGeometry();
export const finish = (color, options) => new THREE.MeshStandardMaterial({ color, ...options });
export const dark = finish('#222b30');
export const silver = finish('#a4adb0', { metalness: .55, roughness: .28 });
export const white = finish('#f1f2ee', { metalness: .23, roughness: .27 });

export function mesh(parent, geometry, surface, x, y, z) {
  const part = new THREE.Mesh(geometry, surface);
  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}

export function box(parent, surface, x, y, z, width, height, length) {
  const part = mesh(parent, boxGeometry, surface, x, y, z);
  part.scale.set(width, height, length);
  return part;
}
