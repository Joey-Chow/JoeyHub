import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { box, finish, mesh } from './primitives.js';

const floorY = 6.672;
const directory = new URL('../../assets/bedroom/', import.meta.url);
const furnishings = [
  { file: 'double-bed.glb', name: 'Double bed', width: 1.82, at: [[-2.36, -3.37]] },
  { file: 'nightstand.glb', name: 'Bedside table', width: .51, at: [[-3.67, -4.39], [-1.05, -4.39]] },
  { file: 'loveseat.glb', name: 'Window loveseat', width: 1.78, at: [[1.44, -1.39]] },
];

export function createBedroom() {
  const group = new THREE.Group();
  group.name = 'Primary bedroom';
  const oak = finish('#bc9471', { roughness: .86 });
  const darkerOak = finish('#b68d6b', { roughness: .86 });
  const walnut = finish('#72513e');
  const warmWhite = finish('#f4e6cd');
  const blue = finish('#57858b', { roughness: .94 });
  const sand = finish('#d8c4a1', { roughness: 1 });
  const linen = finish('#e8ddc7', { roughness: .98 });
  const lampShade = finish('#ffe4ae', { emissive: '#ffb86a', emissiveIntensity: .2 });

  const cabinetFront = finish('#d9d3c7', { roughness: .8 });
  const cabinetFrame = finish('#a58060');
  const hardware = finish('#33383a', { metalness: .35, roughness: .46 });
  const wardrobe = new THREE.Group();
  wardrobe.name = 'Modern wardrobe';
  wardrobe.position.set(-4.22, floorY, -1.60);
  wardrobe.rotation.y = Math.PI / 2;
  group.add(wardrobe);
  box(wardrobe, cabinetFrame, 0, .91, 0, 1.43, 1.82, .57);
  box(wardrobe, hardware, 0, .035, .048, 1.35, .07, .53);
  for (const side of [-1, 1]) {
    box(wardrobe, cabinetFront, side * .348, .95, .29, .685, 1.71, .031);
    box(wardrobe, hardware, side * .057, .91, .315, .018, .28, .032);
  }

  const ceramic = finish('#d5c4a7', { roughness: .65 });
  const soil = finish('#423528');
  const greens = ['#386a44', '#568250', '#6f9662'].map(color => finish(color, { roughness: .84 }));
  const trunk = new THREE.CylinderGeometry(.014, .021, .82, 7);
  const leafShape = new THREE.SphereGeometry(1, 10, 7);
  function plant(x, y, z, scale, name) {
    const pot = new THREE.Group();
    pot.name = name;
    pot.position.set(x, y, z);
    pot.scale.setScalar(scale);
    group.add(pot);
    mesh(pot, new THREE.CylinderGeometry(.19, .14, .29, 16), ceramic, 0, .145, 0);
    mesh(pot, new THREE.CylinderGeometry(.168, .168, .018, 16), soil, 0, .294, 0);
    mesh(pot, trunk, greens[0], 0, .66, 0);
    for (let leaf = 0; leaf < 9; leaf++) {
      const angle = leaf * 2.399;
      const height = .48 + leaf * .068;
      const crown = mesh(pot, leafShape, greens[leaf % 3], Math.sin(angle) * .19, height, Math.cos(angle) * .19);
      crown.scale.set(.105, .045, .25);
      crown.rotation.set(.4, angle, 0, 'YXZ');
    }
  }
  plant(-3.63, floorY, -.99, 1.10, 'Window plant');
  plant(-1.20, 7.13, -4.19, .34, 'Bedside plant');

  const table = new THREE.Group();
  table.name = 'Window side table';
  table.position.set(.19, floorY, -1.31);
  group.add(table);
  mesh(table, new THREE.CylinderGeometry(.25, .25, .054, 24), walnut, 0, .48, 0);
  mesh(table, new THREE.CylinderGeometry(.033, .043, .46, 12), hardware, 0, .231, 0);
  mesh(table, new THREE.CylinderGeometry(.20, .20, .034, 20), hardware, 0, .019, 0);
  box(table, linen, -.06, .524, .055, .24, .035, .145).rotation.y = -.27;
  box(table, blue, -.068, .553, .045, .21, .027, .13).rotation.y = -.14;
  mesh(table, new THREE.CylinderGeometry(.048, .038, .084, 12), ceramic, .098, .55, -.09);

  // Set the finishes into the existing top-floor shell.
  for (let row = 0; row < 14; row++) {
    for (const [index, length] of (row % 2 ? [3.8, 3.44] : [2.65, 4.59]).entries()) {
      const start = index ? 2.68 - length : -4.56;
      box(group, row % 3 ? oak : darkerOak, start + length / 2,
        floorY - .008, -4.76 + row * .30, length - .018, .021, .291);
    }
  }
  box(group, sand, -2.33, floorY + .012, -2.98, 2.85, .025, 3.04);
  box(group, blue, -2.33, floorY + .027, -2.98, 2.70, .008, 2.88);
  box(group, walnut, -2.35, 7.40, -4.79, 3.17, 1.36, .072);
  for (let panel = 0; panel < 17; panel++) {
    box(group, oak, -3.84 + panel * .184, 7.40, -4.744, .105, 1.36, .03);
  }
  box(group, linen, -2.36, 8.08, -4.716, .92, .48, .019);
  box(group, blue, -2.23, 8.01, -4.7, .63, .055, .02).rotation.z = .13;
  box(group, sand, -2.47, 8.12, -4.7, .53, .068, .02).rotation.z = -.17;

  for (const x of [-3.67, -1.05]) {
    const stem = new THREE.CylinderGeometry(.024, .037, .22, 12);
    mesh(group, stem, walnut, x, 7.145, -4.39);
    const shade = new THREE.CylinderGeometry(.105, .146, .18, 20);
    mesh(group, shade, lampShade, x, 7.31, -4.39).castShadow = false;
  }
  for (const x of [-4.47, 2.53]) {
    const curtainWidth = .49;
    for (let fold = 0; fold < 6; fold++) {
      box(group, linen, x + (fold - 2.5) * curtainWidth / 6, 7.63,
        -.73 - .026 * (fold % 2), .092, 1.90, .06);
    }
  }
  box(group, warmWhite, -.94, 8.626, -2.775, 7.28, .012, 4.33);
  box(group, warmWhite, -.86, 8.58, -2.55, 2.2, .03, .047);
  const light = new THREE.PointLight('#ffddb3', 4, 7.5, 2);
  light.position.set(-.65, 8.15, -2.9);
  group.add(light);

  const loader = new GLTFLoader();
  let ready;
  function loadFurniture() {
    ready ??= Promise.allSettled(furnishings.map(async ({ file, name, width, at, rotation = 0 }) => {
      const { scene: model } = await loader.loadAsync(new URL(file, directory).href);
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const scale = width / (bounds.max.x - bounds.min.x);
      model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));
      model.traverse(part => {
        if (!part.isMesh) return;
        part.castShadow = true;
        part.receiveShadow = true;
        const colors = {
          Wood: '#a67851', DarkWood: '#78533a', PillowCover: '#eee1ca',
          Comforter: '#57858b', ComforterLight: '#a5beb7', Sofa: '#d5c1a6',
        };
        if (colors[part.material.name]) {
          part.material.color.set(colors[part.material.name]);
          part.material.roughness = .85;
        }
      });
      for (const [x, z] of at) {
        const anchor = new THREE.Group();
        anchor.name = name;
        anchor.position.set(x, floorY + (name === 'Double bed' ? .04 : .01), z);
        anchor.rotation.y = rotation;
        anchor.scale.setScalar(scale);
        anchor.add(model.clone());
        group.add(anchor);
      }
    }));
    return ready;
  }

  return {
    group,
    loadFurniture,
    setNight(night) {
      light.intensity = night ? 12 : 4;
      lampShade.emissiveIntensity = night ? 1.4 : .2;
    },
  };
}
