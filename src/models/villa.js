import * as THREE from 'three';
import { mesh } from './primitives.js';
import { createLivingRoom } from './living-room.js?v=rear-windows-1';
import { createViolaRoom } from './viola-room.js?v=rear-windows-1';
import { createBedroom } from './bedroom.js?v=garden-trees-1';

export function createVilla() {
  const group = new THREE.Group();
  group.name = 'Coastal villa';
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const finish = (color, options) => new THREE.MeshStandardMaterial({ color, ...options });
  const plaster = finish('#eeeae0');
  const roof = finish('#b6b8b4', { roughness: .86 });
  const trim = finish('#343b40', { metalness: .36, roughness: .45 });
  const timber = finish('#ae845c');
  const timberShadow = finish('#755238');
  const stone = finish('#c0b7a6');
  const floor = finish('#b6a48b');
  const fabric = finish('#ded5c6');
  const glass = finish('#87b3c1', {
    transparent: true, opacity: .23, roughness: .17, metalness: .2, depthWrite: false,
  });
  const railingGlass = finish('#a8c7ce', {
    transparent: true, opacity: .22, roughness: .2, depthWrite: false,
  });
  const lamp = finish('#f8e4bc', { emissive: '#ffb15f', emissiveIntensity: .12 });
  const interior = finish('#cbb393', { emissive: '#e9a166', emissiveIntensity: .06 });

  function block(surface, x, y, z, width, height, depth) {
    const part = new THREE.Mesh(unitBox, surface);
    part.position.set(x, y, z);
    part.scale.set(width, height, depth);
    part.castShadow = !surface.transparent && surface !== lamp;
    part.receiveShadow = !surface.transparent;
    group.add(part);
    return part;
  }

  function glazing(x, z, base, width, height, bays, turn = 0) {
    const facade = new THREE.Group();
    facade.position.set(x, base, z);
    facade.rotation.y = turn;
    group.add(facade);
    function detail(surface, x, y, width, height, depth) {
      facade.add(block(surface, x, y, 0, width, height, depth));
    }
    detail(glass, 0, height / 2, width, height, .025);
    for (let bay = 0; bay <= bays; bay++) {
      detail(trim, width * (bay / bays - .5), height / 2, .044, height, .085);
    }
    for (const y of [0, height]) detail(trim, 0, y, width, .049, .085);
  }

  function roofSlab(x, y, z, width, depth) {
    block(timber, x, y - .095, z, width - .08, .12, depth - .08);
    block(trim, x, y, z, width, .16, depth);
    block(roof, x, y + .103, z, width - .12, .065, depth - .12);
    for (const sign of [-1, 1]) {
      block(trim, x, y + .16, z + sign * (depth / 2 - .24), width - .44, .085, .06);
      block(trim, x + sign * (width / 2 - .24), y + .16, z, .06, .085, depth - .44);
    }
  }

  function gableRoof(x, y, z, width, depth, rise) {
    const half = width / 2;
    const overhang = .42;
    const run = half + overhang;
    const length = depth + 2 * overhang;
    const thickness = .21;
    const slate = finish('#40505b', { metalness: .28, roughness: .56 });

    // Extrude the front profiles towards the sea, keeping the bedroom ceiling level.
    function profile(points, length) {
      const shape = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
      return new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
    }
    block(trim, x, y - .09, z, width + .1, .19, depth + .1);
    const gable = profile([[-half, 0], [0, rise], [half, 0]], depth);
    mesh(group, gable, timber, x, y, z - depth / 2);
    for (let row = 1; row < 12; row++) {
      const t = row / 12;
      block(timberShadow, x, y + t * rise, z, width * (1 - t), .014, depth + .018);
    }

    // A single folded sheet keeps both slopes joined at the ridge.
    function slopes(span, height, length) {
      const edge = rise * (1 - span / half);
      return profile([
        [-span, edge], [0, rise], [span, edge],
        [span, edge + height], [0, rise + height], [-span, edge + height],
      ], length);
    }
    mesh(group, slopes(run, thickness, length), slate, x, y, z - length / 2);
    mesh(group, slopes(.14, .065, length), trim, x, y + thickness, z - length / 2);
    const seamWidth = .032;
    const seam = slopes(run, .04, seamWidth);
    for (let i = 1; i < 10; i++) {
      mesh(group, seam, trim, x, y + thickness, z + length * (i / 10 - .5) - seamWidth / 2);
    }
  }

  function railing(x, z, base, length, turn = 0) {
    const rail = new THREE.Group();
    rail.position.set(x, base, z);
    rail.rotation.y = turn;
    group.add(rail);
    rail.add(block(railingGlass, 0, .46, 0, length, .71, .023));
    rail.add(block(trim, 0, .85, 0, length + .04, .041, .046));
    const spans = Math.ceil(length / 1.22);
    for (let post = 0; post <= spans; post++) {
      rail.add(block(trim, length * (post / spans - .5), .43, 0, .036, .86, .044));
    }
  }

  function balcony(x, y, front, width, depth) {
    block(plaster, x, y - .09, front - depth / 2, width, .23, depth);
    block(stone, x, y + .04, front - depth / 2, width - .08, .055, depth - .06);
    railing(x, front - .075, y + .065, width - .16);
    for (const sign of [-1, 1]) {
      railing(x + sign * (width / 2 - .08), front - depth / 2, y + .065, depth - .15, Math.PI / 2);
    }
  }

  function rearWall(left, right, back, base, height, [openingLeft, openingRight]) {
    const sill = .86;
    const lintel = .24;
    const openingWidth = openingRight - openingLeft;
    const openingHeight = height - sill - lintel;
    const middle = (openingLeft + openingRight) / 2;
    const wallThickness = .24;
    block(plaster, (left + right) / 2, base + sill / 2, back, right - left, sill, wallThickness);
    block(plaster, (left + right) / 2, base + height - lintel / 2, back, right - left, lintel, wallThickness);
    for (const [start, end] of [[left, openingLeft], [openingRight, right]]) {
      block(plaster, (start + end) / 2, base + sill + openingHeight / 2, back,
        end - start, openingHeight, wallThickness);
    }
    glazing(middle, back, base + sill, openingWidth, openingHeight, Math.round(openingWidth / 1.25), Math.PI);
    block(stone, middle, base + sill - .026, back, openingWidth + .08, .052, .32);
  }

  function room({ left, right, front, back, base, height, rearWindow, corner = false, screen = false, furnished = true }) {
    const width = right - left;
    const depth = front - back;
    const x = (left + right) / 2;
    const z = (front + back) / 2;
    block(floor, x, base + .035, z, width, .09, depth);
    rearWall(left, right, back, base, height, rearWindow);
    block(plaster, left, base + height / 2, z, .23, height, depth);
    const sideGlass = corner ? Math.min(depth - .35, 2.35) : 0;
    block(plaster, right, base + height / 2, back + (depth - sideGlass) / 2,
      .22, height, depth - sideGlass);
    if (sideGlass) glazing(right, front - sideGlass / 2, base + .08, sideGlass, height - .11, 3, Math.PI / 2);
    glazing(x, front, base + .08, width, height - .11, Math.round(width / 1.18));

    if (!furnished) return;
    block(fabric, x, base + .23, z, width * .52, .38, .74);
    block(fabric, x, base + .54, z - .27, width * .52, .35, .19);
    block(timber, x + .4, base + .26, z + .91, 1.02, .1, .48);
    block(lamp, x - width * .26, base + height - .43, z + .22, .23, .26, .23);
    block(trim, x - width * .26, base + height - .16, z + .22, .022, .32, .022);

    if (screen) {
      block(timberShadow, x + .2, base + height / 2, front + .046, width * .43, height - .26, .085);
      for (let row = 0; row < 19; row++) {
        block(timber, x + .2, base + .2 + row * (height - .4) / 18,
          front + .102, width * .43, .085, .026);
      }
    }
  }

  // Two low wings flank the recessed stair hall. The upper floor is set back.
  room({ left: -8.65, right: -3.18, front: 1.72, back: -5.54, base: 1.4, height: 2.52, rearWindow: [-8.03, -3.83], furnished: false });
  room({ left: -1.7, right: 4.91, front: 1.97, back: -5.54, base: 1.4, height: 2.52, rearWindow: [-.99, 4.21], corner: true });
  room({ left: -8.38, right: -3.18, front: 1.08, back: -5.30, base: 4.08, height: 2.30, rearWindow: [-6.66, -3.69], corner: true, furnished: false });
  room({ left: -1.7, right: 4.72, front: 1.24, back: -5.30, base: 4.08, height: 2.30, rearWindow: [-.99, 4.02], corner: true, screen: true });
  room({ left: -4.6, right: 2.72, front: -.60, back: -4.95, base: 6.59, height: 2.10, rearWindow: [-.54, 2.22], corner: true, furnished: false });
  const bedroom = createBedroom();
  const violaRoom = createViolaRoom();
  const livingRoom = createLivingRoom();
  group.add(bedroom.group, violaRoom.group, livingRoom.group);
  block(plaster, -5.91, 4.00, -1.91, 5.49, .20, 7.29);
  block(plaster, 1.61, 4.00, -1.78, 6.75, .20, 7.54);
  roofSlab(-5.83, 6.48, -2.08, 5.97, 7.15);
  roofSlab(1.54, 6.48, -1.97, 7.26, 7.41);
  gableRoof(-.94, 8.82, -2.815, 7.56, 4.51, 2.12);

  block(stone, -2.43, 3.93, -3.02, 1.51, 5.03, 4.84);
  glazing(-2.44, -.22, 1.48, 1.44, 2.43, 2);
  glazing(-2.44, -.22, 4.10, 1.44, 2.24, 2);
  block(interior, -2.44, 3.88, -.48, 1.39, 4.8, .065);
  roofSlab(-2.43, 6.48, -2.68, 1.54, 5.53);

  balcony(-5.46, 4.06, 2.54, 4.42, 1.47);
  balcony(1.61, 4.06, 2.78, 7.10, 1.56);
  balcony(1.61, 6.61, 1.83, 6.98, 2.43);

  roofSlab(-6.82, 3.54, 1.97, 3.85, 1.95);
  for (const x of [-8.35, -5.31]) block(stone, x, 2.46, 2.7, .38, 2.12, .41);
  block(timber, -6.81, 2.48, 1.79, 1.17, 2.04, .12);
  block(trim, -6.41, 2.42, 1.88, .028, .36, .04);

  return {
    group,
    bedroom,
    violaRoom,
    livingRoom,
    setNight(night) {
      interior.emissiveIntensity = night ? .60 : .06;
      lamp.emissiveIntensity = night ? 2.3 : .12;
      bedroom.setNight(night);
      violaRoom.setNight(night);
      livingRoom.setNight(night);
    },
  };
}
