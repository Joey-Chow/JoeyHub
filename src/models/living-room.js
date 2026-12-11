import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { box, finish, mesh } from './primitives.js';

const floorY = 1.49;
const assets = new URL('../../assets/living-room/', import.meta.url);
const furniture = [
  { file: 'sofa', name: 'Living room sofa', width: 2.75, at: [-7.88, 1.524, -2.05],
    rotation: Math.PI / 2, colors: { Red: '#eee0c9', DarkRed: '#c3ad91' } },
  { file: 'armchair', name: 'Reading armchair', width: 1.02, at: [-7.35, floorY, -4.10],
    rotation: .45, colors: { Couch_Blue: '#78958d', Black: '#3d443e' } },
  { file: 'coffee-table', name: 'Coffee table', width: 1.20, at: [-6.42, 1.524, -2.05],
    rotation: Math.PI / 2, colors: { wood: '#a27653' } },
  { file: 'television', name: 'Television', width: 1.32, at: [-3.65, 2.04, -2.05],
    rotation: Math.PI / 2, colors: { metal: '#252f38', metalDark: '#171e22' } },
  { file: 'floor-lamp', name: 'Floor lamp', width: .281, at: [-8.11, floorY, -4.82],
    colors: { Grey: '#464846', LightMetal: '#94785e' } },
];

export function createLivingRoom() {
  const group = new THREE.Group();
  group.name = 'Living room';
  const oak = ['#bf9974', '#caa882', '#cfaf8b'].map(color => finish(color, { roughness: .86 }));
  const walnut = finish('#89654e');
  const cream = finish('#ebe2ce');
  const rug = finish('#b9b0a0', { roughness: 1 });
  const stone = finish('#d8cfc0');
  const sea = finish('#648688');
  const sky = finish('#afc5c3');
  const sand = finish('#d8bb91');
  const brass = finish('#b79b71', { metalness: .3 });
  const glow = finish('#ffebca', { emissive: '#ffbd78', emissiveIntensity: .25 });

  for (let row = 0; row < 24; row++) {
    box(group, oak[row % oak.length], -5.92, floorY - .003, -5.28 + row * .296, 5.25, .014, .289);
  }
  box(group, cream, -5.92, 3.883, -1.90, 5.26, .021, 7.19);
  box(group, cream, -6.65, 1.501, -2.05, 3.40, .023, 3.46);
  box(group, rug, -6.65, 1.516, -2.05, 3.27, .014, 3.34);

  // The media wall sits opposite the sofa, clear of the seaward glazing.
  box(group, stone, -3.313, 2.68, -2.05, .036, 1.93, 3.03);
  for (let slat = 0; slat < 7; slat++) {
    box(group, oak[0], -3.28, 2.68, -3.51 + slat * .076, .057, 1.93, .039);
  }
  box(group, walnut, -3.56, 1.83, -2.05, .42, .42, 2.45);
  box(group, oak[1], -3.57, 2.014, -2.05, .47, .052, 2.50);
  for (const z of [-2.87, -2.05, -1.23]) {
    box(group, oak[0], -3.783, 1.82, z, .03, .31, .793);
    box(group, brass, -3.806, 1.89, z, .027, .024, .12);
  }

  // Hang the prints on the side wall so the rear glazing stays clear.
  for (const [z, width] of [[-2.62, 1.22], [-1.38, .82]]) {
    const frame = new THREE.Group();
    frame.position.set(-8.50, 2.86, z);
    frame.rotation.y = Math.PI / 2;
    group.add(frame);
    box(frame, walnut, 0, 0, 0, width, .81, .045);
    box(frame, cream, 0, 0, .028, width - .065, .744, .02);
    box(frame, sky, 0, 0, .044, width - .17, .59, .012);
    box(frame, sea, 0, -.10, .053, width - .17, .18, .01);
    box(frame, sand, 0, -.26, .054, width - .17, .08, .012);
    mesh(frame, new THREE.CircleGeometry(.075, 22), sand, .14, .13, .055);
  }
  // Books and ceramics on the coffee table.
  box(group, sea, -6.42, 1.963, -2.33, .29, .038, .21).rotation.y = .21;
  box(group, cream, -6.44, 1.993, -2.34, .23, .027, .16).rotation.y = -.07;
  mesh(group, new THREE.CylinderGeometry(.086, .063, .102, 18), stone, -6.39, 1.993, -1.82);

  const plant = new THREE.Group();
  plant.name = 'Window plant';
  plant.position.set(-4.04, floorY, .84);
  group.add(plant);
  const soil = finish('#4b4136');
  const greens = ['#46695a', '#628374', '#80a18a'].map(color => finish(color));
  mesh(plant, new THREE.CylinderGeometry(.245, .185, .36, 22), sand, 0, .18, 0);
  mesh(plant, new THREE.CylinderGeometry(.220, .220, .02, 22), soil, 0, .353, 0);
  mesh(plant, new THREE.CylinderGeometry(.016, .023, .96, 8), greens[0], 0, .78, 0);
  const leaf = new THREE.SphereGeometry(1, 12, 8);
  for (let index = 0; index < 10; index++) {
    const angle = index * 2.399;
    const part = mesh(plant, leaf, greens[index % 3],
      Math.sin(angle) * .19, .55 + index * .074, Math.cos(angle) * .19);
    part.scale.set(.115, .044, .24);
    part.rotation.set(.43, angle, 0, 'YXZ');
  }

  for (const z of [-3.68, -.24]) {
    box(group, walnut, -5.91, 3.858, z, 1.30, .035, .077);
    box(group, glow, -5.91, 3.837, z, 1.24, .012, .045).castShadow = false;
  }
  const ceilingLight = new THREE.PointLight('#ffe4c6', 6, 7);
  ceilingLight.position.set(-5.93, 3.63, -1.84);
  const readingLight = new THREE.PointLight('#ffce98', 1.1, 4);
  readingLight.position.set(-8.11, 3.03, -4.82);
  group.add(ceilingLight, readingLight);

  const loader = new GLTFLoader();
  let ready;
  return {
    group,
    loadFurniture() {
      ready ??= Promise.allSettled(furniture.map(async ({ file, name, width, at, rotation = 0, colors }) => {
        const { scene: model } = await loader.loadAsync(new URL(file + '.glb', assets).href);
        const bounds = new THREE.Box3().setFromObject(model);
        const center = bounds.getCenter(new THREE.Vector3());
        model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
        model.traverse(part => {
          if (!part.isMesh) return;
          part.castShadow = part.receiveShadow = true;
          const materialName = part.material.name;
          if (colors[materialName]) part.material.color.set(colors[materialName]);
          if (file === 'floor-lamp' && materialName === 'Light') {
            part.material = glow;
            part.castShadow = false;
          }
        });
        const anchor = new THREE.Group();
        anchor.name = name;
        anchor.position.set(...at);
        anchor.rotation.y = rotation;
        anchor.scale.setScalar(width / (bounds.max.x - bounds.min.x));
        anchor.add(model);
        group.add(anchor);
      }));
      return ready;
    },
    setNight(night) {
      ceilingLight.intensity = night ? 12 : 6;
      readingLight.intensity = night ? 5 : 1.1;
      glow.emissiveIntensity = night ? 1.5 : .25;
    },
  };
}
