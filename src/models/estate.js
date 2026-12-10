import * as THREE from 'three';
import { box, dark, finish, mesh, silver } from './primitives.js';

import { modelY, mooringLine, pickup, yacht } from './vehicles.js';

const canopyGeometry = new THREE.IcosahedronGeometry(1, 1);
const branchGeometry = new THREE.CylinderGeometry(.62, 1, 1, 7);
const bark = finish('#59463a');
const leafMaterial = finish('#ffffff', { roughness: 1 });

function createGarden(estate, groundAt) {
  const plantings = [
    ['Japanese maple', -13.4, 2.9, 1.04, ['#ab382c', '#d05237', '#e4774b']],
    ['Japanese maple', -11.7, -11.0, 1.10, ['#8d332e', '#bd4a35', '#d66a43']],
    ['Flowering cherry', -14.3, -11.0, 1.27, ['#dc8daa', '#f4b7cb', '#ffe0e9']],
    ['Flowering cherry', 3.5, -9.8, 1.12, ['#d58caa', '#efaac2', '#ffdae8']],
    ['Golden birch', -5.1, -11.3, 1.28, ['#9b9b44', '#c6b552', '#ded287']],
    ['Golden birch', 14.1, -8.8, 1.13, ['#a9a847', '#c1b64b', '#e0cc79']],
    ['Evergreen', -1.0, -10.6, 1.06, ['#315147', '#3c6b54', '#5e8465']],
    ['Evergreen', 15.8, 3.8, .90, ['#284f43', '#3a6955', '#52836a']],
  ];
  const canopy = [
    [-.66, 2.24, .13, .95], [.68, 2.38, .12, .91], [0, 2.49, -.66, .91],
    [.15, 2.44, .62, .86], [-.42, 2.88, -.20, .76], [.49, 2.93, -.19, .74], [0, 3.22, .14, .72],
  ];
  const up = new THREE.Vector3(0, 1, 0);
  for (const [name, x, z, size, colors] of plantings) {
    const tree = new THREE.Group();
    tree.name = name;
    tree.position.set(x, groundAt(x, z) - .04, z);
    tree.scale.setScalar(size);
    estate.add(tree);
    const crown = new THREE.InstancedMesh(canopyGeometry, leafMaterial, canopy.length);
    const transform = new THREE.Object3D();
    canopy.forEach(([cx, cy, cz, radius], index) => {
      transform.position.set(cx, cy, cz);
      transform.rotation.y = index * 1.3;
      transform.scale.set(radius, radius * .82, radius * .94);
      transform.updateMatrix();
      crown.setMatrixAt(index, transform.matrix);
      crown.setColorAt(index, new THREE.Color(colors[index % colors.length]));
    });
    crown.castShadow = true;
    crown.receiveShadow = true;
    tree.add(crown);
    mesh(tree, branchGeometry, bark, 0, 1.23, 0).scale.set(.15, 2.52, .15);
    for (const [cx, cy, cz] of canopy.slice(0, 4)) {
      const root = new THREE.Vector3(0, 1.35, 0);
      const tip = new THREE.Vector3(cx, cy, cz);
      const center = root.clone().lerp(tip, .5);
      const direction = tip.sub(root);
      const limb = mesh(tree, branchGeometry, bark, center.x, center.y, center.z);
      limb.scale.set(.072, direction.length(), .072);
      limb.quaternion.setFromUnitVectors(up, direction.normalize());
    }
  }

  const pavers = finish('#c8bda3', { roughness: 1 });
  const beds = [
    [-15.2, 0.4, '#eaa8bd'], [-11.9, -.6, '#ad8fce'], [-11.8, 4.6, '#f5d199'],
    [9.0, -7.1, '#d697bc'], [12.6, 3.7, '#a796d2'],
  ];
  for (let index = 0; index < 24; index++) {
    const x = -16.35 + Math.sin(index * .27) * .22;
    const z = 5.55 - index * .63;
    box(estate, pavers, x, groundAt(x, z) + .015, z, .91, .075, .40).rotation.y = .18 * Math.cos(index * .27);
  }
  for (const [x, z, color] of beds) {
    const petals = finish(color);
    for (let index = 0; index < 12; index++) {
      const angle = index * 2.399;
      const radius = Math.sqrt((index + 1) / 12);
      const px = x + 1.04 * radius * Math.cos(angle);
      const pz = z + .64 * radius * Math.sin(angle);
      const base = groundAt(px, pz);
      mesh(estate, canopyGeometry, petals, px, base + .17, pz).scale.set(.15, .20, .15);
    }
  }
}

function createPlayground(estate, groundAt) {
  const playground = new THREE.Group();
  playground.name = 'Garden playground';
  const x = -13.1;
  const z = -5.2;
  const corners = [-1, 1].flatMap(side => [-1, 1].map(end => groundAt(x + side * 2.85, z + end * 3.45)));
  playground.position.set(x, Math.max(...corners) + .045, z);
  estate.add(playground);

  const rubber = finish('#c6a77e', { roughness: 1 });
  const teal = finish('#377e7e');
  const yellow = finish('#e1a84a');
  const peach = finish('#d46c52');
  const pole = new THREE.CylinderGeometry(1, 1, 1, 10);
  const up = new THREE.Vector3(0, 1, 0);
  function beam(parent, material, from, to, radius) {
    const start = new THREE.Vector3(...from);
    const direction = new THREE.Vector3(...to).sub(start);
    const middle = start.addScaledVector(direction, .5);
    const piece = mesh(parent, pole, material, middle.x, middle.y, middle.z);
    piece.scale.set(radius, direction.length(), radius);
    piece.quaternion.setFromUnitVectors(up, direction.normalize());
    return piece;
  }

  box(playground, rubber, 0, -.19, 0, 5.7, .38, 6.9);
  const trampoline = new THREE.Group();
  trampoline.name = 'Trampoline';
  trampoline.position.set(-1.37, 0, 1.54);
  playground.add(trampoline);
  const matHeight = .56;
  mesh(trampoline, new THREE.CylinderGeometry(1.02, 1.02, .09, 32), dark, 0, matHeight - .045, 0);
  mesh(trampoline, new THREE.TorusGeometry(1.07, .13, 10, 32), teal, 0, matHeight, 0).rotation.x = Math.PI / 2;
  for (const angle of [0, Math.PI / 2, Math.PI, Math.PI * 1.5]) {
    const px = Math.cos(angle) * .93;
    const pz = Math.sin(angle) * .93;
    beam(trampoline, silver, [px, .03, pz], [px, .51, pz], .045);
  }

  const swing = new THREE.Group();
  swing.name = 'Two-seat swing set';
  swing.position.set(.92, 0, -1.73);
  playground.add(swing);
  for (const side of [-1, 1]) {
    for (const foot of [-.80, .80]) {
      beam(swing, teal, [side * 1.40, .02, foot], [side * 1.28, 2.25, 0], .055);
    }
  }
  beam(swing, teal, [-1.47, 2.25, 0], [1.47, 2.25, 0], .061);
  const swingSeats = [-.61, .61].map(x => {
    const seat = new THREE.Group();
    seat.position.set(x, 2.20, 0);
    swing.add(seat);
    for (const offset of [-.22, .22]) {
      beam(seat, silver, [offset, -1.65, .06], [offset, 0, 0], .012);
    }
    box(seat, yellow, 0, -1.67, .06, .52, .08, .27);
    return seat;
  });

  const slide = new THREE.Group();
  slide.name = 'Slide and ladder';
  slide.position.set(1.34, 0, .38);
  playground.add(slide);
  box(slide, yellow, 0, 1.20, 0, .73, .09, .57);
  for (const side of [-1, 1]) {
    beam(slide, teal, [side * .33, .02, -.89], [side * .33, 1.55, -.22], .042);
    beam(slide, teal, [side * .32, .02, .04], [side * .32, 1.29, .04], .045);
  }
  for (let step = 1; step <= 4; step++) {
    const progress = step / 5;
    box(slide, teal, 0, progress * 1.22, -.89 + progress * .64, .62, .05, .11);
  }
  const chute = box(slide, peach, 0, .66, .92, .62, .068, 1.65);
  chute.rotation.x = .67;
  for (const side of [-1, 1]) {
    box(slide, peach, side * .31, .72, .92, .055, .13, 1.65).rotation.x = .67;
  }
  box(slide, peach, 0, .153, 1.69, .62, .07, .36);

  return { trampoline, matHeight, swingSeats, slide };
}

export function createEstateDetails(groundAt) {
  const estate = new THREE.Group();
  const harbor = new THREE.Group();
  const hedge = new THREE.Group();
  hedge.name = 'Perimeter hedge and gates';
  estate.add(hedge);

  const left = -17.2;
  const right = 19.15;
  const back = -14.5;
  const front = 7.15;
  const walk = [-4.85, -2.75];
  const entrance = [-4.55, 1.85];
  const driveStart = 5.55;
  const padTop = 1.28;
  const drive = finish('#88877d', { roughness: 1 });
  const driveWidth = right - driveStart;
  const driveDepth = entrance[1] - entrance[0];
  const driveCenter = (entrance[0] + entrance[1]) / 2;
  box(estate, drive, driveStart + driveWidth / 2, padTop - .37, driveCenter, driveWidth, .74, driveDepth);
  for (const [vehicle, z] of [[modelY(), -2.98], [pickup(), .02]]) {
    vehicle.position.set(8.52, padTop, z);
    vehicle.rotation.y = Math.PI / 2;
    estate.add(vehicle);
  }
  createGarden(estate, groundAt);
  const playground = createPlayground(estate, groundAt);

  const hedgeRuns = [
    [left, back, right, back], [left, back, left, front],
    [left, front, walk[0], front], [walk[1], front, right, front],
    [right, back, right, entrance[0]], [right, entrance[1], right, front],
  ];
  const shrubs = [];
  for (const [x1, z1, x2, z2] of hedgeRuns) {
    const steps = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / .53);
    for (let step = 0; step <= steps; step++) {
      const x = THREE.MathUtils.lerp(x1, x2, step / steps);
      const z = THREE.MathUtils.lerp(z1, z2, step / steps);
      shrubs.push([x, groundAt(x, z), z, z === front ? 1.10 : 1.47]);
    }
  }
  const foliage = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1), finish('#ffffff', { roughness: 1 }), shrubs.length,
  );
  const shrub = new THREE.Object3D();
  shrubs.forEach(([x, y, z, height], index) => {
    shrub.position.set(x, y + height * .45, z);
    shrub.scale.set(.46 + .035 * Math.sin(index * 3), height * .55, .43);
    shrub.rotation.y = index * 2.4;
    shrub.updateMatrix();
    foliage.setMatrixAt(index, shrub.matrix);
    foliage.setColorAt(index, new THREE.Color(index % 3 === 0 ? '#355e39' : '#23492f'));
  });
  foliage.castShadow = true;
  foliage.receiveShadow = true;
  hedge.add(foliage);

  const pillar = finish('#a39c8b');
  const slat = finish('#886950');
  function gate(name, x, z, width, turn, base) {
    const frame = new THREE.Group();
    frame.name = name;
    frame.position.set(x, base, z);
    frame.rotation.y = turn;
    hedge.add(frame);
    for (const side of [-1, 1]) {
      box(frame, pillar, side * width / 2, .62, 0, .28, 1.33, .31);
      box(frame, dark, side * width / 2, 1.30, 0, .34, .075, .37);
    }
    const clear = width - .32;
    for (const y of [.20, 1.06]) box(frame, dark, 0, y, 0, clear, .072, .096);
    const count = Math.floor(clear / .14);
    for (let i = 0; i < count; i++) {
      box(frame, slat, clear * ((i + .5) / count - .5), .63, 0, .096, .83, .07);
    }
    box(frame, dark, 0, .63, .06, .035, .89, .04);
  }
  gate('Pedestrian side gate', (walk[0] + walk[1]) / 2, front, walk[1] - walk[0], 0,
    groundAt((walk[0] + walk[1]) / 2, front));
  gate('Main driveway gate', right, (entrance[0] + entrance[1]) / 2, entrance[1] - entrance[0],
    Math.PI / 2, padTop);
  const rampStart = right;
  const rampEnd = right + 4.2;
  const rampVertices = [
    rampStart, padTop, entrance[0],
    rampStart, padTop, entrance[1],
    rampEnd, groundAt(rampEnd, entrance[0]) + .035, entrance[0],
    rampEnd, groundAt(rampEnd, entrance[1]) + .035, entrance[1],
  ];
  const ramp = new THREE.BufferGeometry();
  ramp.setAttribute('position', new THREE.Float32BufferAttribute(rampVertices, 3));
  ramp.setIndex([0, 1, 2, 1, 3, 2]);
  ramp.computeVertexNormals();
  mesh(estate, ramp, drive, 0, 0, 0).castShadow = false;


  const boat = yacht();
  boat.position.set(-1.25, -.25, 20.65);
  harbor.add(boat);
  mooringLine(harbor, [-2.94, .63, 18.15], [-2.42, .56, 18.67]);
  mooringLine(harbor, [-2.94, .63, 21.0], [-2.30, .58, 22.10]);
  return { estate, harbor, boat, playground };
}
