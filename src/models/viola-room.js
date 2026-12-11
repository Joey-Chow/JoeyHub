import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { box, finish, mesh } from './primitives.js';

const floor = 4.16;
const assets = new URL('../../assets/viola-room/', import.meta.url);
const furniture = [
  { file: 'bed', name: 'Viola’s single bed', width: 1.06, x: -7.37, z: -3.93, rotation: Math.PI,
    colors: { wood: '#bc946f', metal: '#ddb899', carpet: '#947bb7', carpetWhite: '#fff2e0' } },
  { file: 'desk', name: 'Writing desk', width: 1.42, x: -4.56, z: -4.75,
    colors: { Wood: '#c49b76', DarkWood: '#9b7358' } },
  { file: 'chair', name: 'Desk chair', width: .49, x: -4.55, z: -3.95, rotation: Math.PI,
    colors: { carpet: '#849c87', metalMedium: '#64596b' } },
  { file: 'bookcase', name: 'Bookcase with books', width: 1.02, x: -3.55, z: -3.36, rotation: -Math.PI / 2,
    colors: { Wood1: '#c19a76', Wood2: '#e1c4a7', DarkWood: '#98715a' } },
];

export function createViolaRoom() {
  const group = new THREE.Group();
  group.name = 'Viola’s room';
  const oak = finish('#c39c78');
  const paleOak = finish('#d2af8c');
  const cream = finish('#f3e4cc');
  const lilac = finish('#ac93c3');
  const sage = finish('#8da991');
  const coral = finish('#cf8e87');
  const gold = finish('#ddb77e');
  const glow = finish('#fff0d1', { emissive: '#ffc581', emissiveIntensity: .22 });

  // The window wall stays open to the view of the coast.
  for (let row = 0; row < 21; row++) {
    box(group, row % 3 ? oak : paleOak, -5.78, floor + .004, -5.035 + row * .295, 4.92, .012, .286);
  }
  box(group, cream, -5.78, 6.34, -2.12, 5.00, .024, 6.17);
  box(group, lilac, -7.49, 4.97, -5.163, 1.56, 1.60, .025);
  box(group, paleOak, -5.78, 4.22, -5.15, 4.95, .11, .05);

  // Keep the rainbow above the bed, with the other prints on the side wall.
  box(group, paleOak, -7.37, 5.49, -5.128, .84, .61, .044);
  box(group, cream, -7.37, 5.49, -5.101, .77, .54, .018);
  [coral, gold, sage, lilac].forEach((surface, index) => {
    mesh(group, new THREE.TorusGeometry(.206 - index * .041, .013, 7, 22, Math.PI),
      surface, -7.37, 5.403, -5.084);
  });
  for (const [z, surface] of [[-4.19, sage], [-3.53, coral]]) {
    const frame = new THREE.Group();
    frame.position.set(-8.245, 5.47, z);
    frame.rotation.y = Math.PI / 2;
    group.add(frame);
    box(frame, paleOak, 0, 0, 0, .47, .54, .035);
    box(frame, cream, 0, 0, .024, .40, .47, .018);
    mesh(frame, new THREE.CircleGeometry(.108, 20), surface, 0, .04, .036);
    box(frame, surface, 0, -.13, .037, .24, .025, .012);
  }

  // Keep the center open and put the reading cushions beside the window.
  mesh(group, new THREE.CylinderGeometry(.98, .98, .023, 40), cream, -5.70, floor + .02, -2.30);
  mesh(group, new THREE.CylinderGeometry(.89, .89, .017, 40), lilac, -5.70, floor + .033, -2.30);
  mesh(group, new THREE.CylinderGeometry(.57, .57, .024, 36), sage, -7.10, floor + .023, -.79);
  mesh(group, new THREE.SphereGeometry(1, 20, 14), coral, -7.08, floor + .20, -.83)
    .scale.set(.44, .20, .42);
  mesh(group, new THREE.SphereGeometry(1, 20, 14), cream, -7.37, floor + .25, -.96)
    .scale.set(.22, .17, .21);

  const toyChest = new THREE.Group();
  toyChest.position.set(-5.14, floor, -.02);
  group.add(toyChest);
  box(toyChest, paleOak, 0, .22, 0, .84, .41, .42);
  box(toyChest, sage, 0, .447, 0, .88, .055, .46);
  box(toyChest, cream, 0, .29, .224, .17, .041, .025);
  [lilac, coral, gold].forEach((surface, index) => {
    box(toyChest, surface, -.24 + index * .23, .525, 0, .10, .10, .10).rotation.y = index * .32;
  });

  const lamp = mesh(group, new THREE.CylinderGeometry(.22, .32, .19, 24), glow, -5.70, 6.18, -2.73);
  lamp.castShadow = false;
  const light = new THREE.PointLight('#ffe1be', 5, 7);
  light.position.set(-5.70, 5.98, -2.73);
  group.add(light);

  const loader = new GLTFLoader();
  let ready;
  return {
    group,
    loadFurniture() {
      ready ??= Promise.allSettled(furniture.map(async ({ file, name, width, x, z, rotation = 0, colors }) => {
        const { scene: model } = await loader.loadAsync(new URL(file + '.glb', assets).href);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
        model.traverse(part => {
          if (!part.isMesh) return;
          part.castShadow = part.receiveShadow = true;
          const color = colors[part.material.name];
          if (color) part.material.color.set(color);
        });
        const anchor = new THREE.Group();
        anchor.name = name;
        anchor.position.set(x, floor + .017, z);
        anchor.rotation.y = rotation;
        anchor.scale.setScalar(width / (bounds.max.x - bounds.min.x));
        anchor.add(model);
        group.add(anchor);
      }));
      return ready;
    },
    setNight(night) {
      light.intensity = night ? 12 : 5;
      glow.emissiveIntensity = night ? 1.5 : .22;
    },
  };
}
