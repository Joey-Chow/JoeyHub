import * as THREE from 'three';

const boxGeometry = new THREE.BoxGeometry();
const tireGeometry = new THREE.CylinderGeometry(.35, .35, .22, 20);
const rimGeometry = new THREE.CylinderGeometry(.22, .22, .024, 16);
const finish = (color, options) => new THREE.MeshStandardMaterial({ color, ...options });
const dark = finish('#222b30');
const silver = finish('#a4adb0', { metalness: .55, roughness: .28 });
const windshield = finish('#233c46', { metalness: .42, roughness: .17 });
const white = finish('#f1f2ee', { metalness: .23, roughness: .27 });
const red = finish('#9f2930', { emissive: '#701017', emissiveIntensity: .24 });
const headlight = finish('#d9f6ff', { emissive: '#c2ebff', emissiveIntensity: .35 });

function mesh(parent, geometry, surface, x, y, z) {
  const part = new THREE.Mesh(geometry, surface);
  part.position.set(x, y, z);
  part.castShadow = true;
  part.receiveShadow = true;
  parent.add(part);
  return part;
}

function box(parent, surface, x, y, z, width, height, length) {
  const part = mesh(parent, boxGeometry, surface, x, y, z);
  part.scale.set(width, height, length);
  return part;
}

// Each section runs counterclockwise in the XY plane, from stern/rear to front.
function shell(parent, material, sections) {
  const vertices = [];
  const triangles = [];
  const sides = sections[0][1].length;
  sections.forEach(([z, outline], index) => {
    outline.forEach(([x, y]) => vertices.push(x, y, z));
    if (!index) return;
    for (let side = 0; side < sides; side++) {
      const a = (index - 1) * sides + side;
      const b = (index - 1) * sides + (side + 1) % sides;
      triangles.push(a, b, b + sides, a, b + sides, a + sides);
    }
  });
  const last = (sections.length - 1) * sides;
  for (let side = 1; side < sides - 1; side++) {
    triangles.push(0, side + 1, side, last, last + side, last + side + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(triangles);
  const faceted = geometry.toNonIndexed();
  faceted.computeVertexNormals();
  geometry.dispose();
  return mesh(parent, faceted, material, 0, 0, 0);
}

function section(z, width, bottom, top, upper = width * .92, lower = width * .85) {
  return [z, [[-lower, bottom], [lower, bottom], [width, bottom + (top - bottom) * .52],
    [upper, top], [-upper, top], [-width, bottom + (top - bottom) * .52]]];
}

function wheels(car, width, wheelbase) {
  for (const side of [-1, 1]) {
    for (const axle of [-wheelbase / 2, wheelbase / 2]) {
      mesh(car, tireGeometry, dark, side * width, .35, axle).rotation.z = Math.PI / 2;
      mesh(car, rimGeometry, silver, side * (width + .112), .35, axle).rotation.z = Math.PI / 2;
    }
  }
}

function modelY() {
  const car = new THREE.Group();
  car.name = 'Tesla Model Y';
  shell(car, white, [
    section(-2.34, .82, .32, .92), section(-1.97, .96, .25, 1.08),
    section(.93, .96, .24, 1.02), section(1.91, .91, .28, .86),
    section(2.34, .80, .35, .72),
  ]);
  shell(car, windshield, [
    section(-1.83, .79, .99, 1.10), section(-1.04, .79, 1.01, 1.47, .66),
    section(.09, .78, .99, 1.59, .65), section(.64, .77, .98, 1.48, .64),
    section(1.29, .76, .94, 1.01),
  ]);
  wheels(car, .84, 2.86);
  for (const x of [-.62, .62]) {
    box(car, headlight, x, .705, 2.345, .30, .052, .02);
    box(car, red, x, .88, -2.345, .33, .071, .02);
    box(car, white, Math.sign(x) * .96, 1.14, .66, .24, .091, .16);
  }
  box(car, dark, 0, .40, 2.345, 1.16, .105, .02);
  box(car, silver, 0, .66, 2.36, .062, .045, .014);
  return car;
}

function pickup() {
  const truck = new THREE.Group();
  truck.name = 'Pickup truck';
  const paint = finish('#56685d', { metalness: .24, roughness: .34 });
  shell(truck, paint, [
    section(-2.63, .95, .34, .85), section(-2.2, 1.01, .27, .88),
    section(1.24, 1.01, .26, 1.07), section(2.62, .95, .33, 1.03),
  ]);
  shell(truck, windshield, [
    section(-.70, .92, .84, .96), section(-.52, .91, .87, 1.76, .83),
    section(.65, .91, .95, 1.76, .81), section(1.24, .89, 1.04, 1.10),
  ]);
  box(truck, paint, 0, 1.77, .04, 1.70, .085, 1.34);
  box(truck, dark, 0, .91, -1.67, 1.62, .065, 1.79);
  for (const x of [-.92, .92]) box(truck, paint, x, 1.075, -1.66, .18, .43, 1.91);
  box(truck, paint, 0, 1.04, -2.60, 1.96, .36, .15);
  box(truck, dark, 0, .79, 2.625, 1.26, .28, .04);
  box(truck, silver, 0, .45, 2.65, 1.90, .14, .12);
  for (const x of [-.78, .78]) {
    box(truck, headlight, x, .87, 2.63, .28, .16, .036);
    box(truck, red, x, 1.0, -2.69, .14, .28, .035);
    box(truck, dark, Math.sign(x) * 1.05, 1.31, .78, .21, .14, .18);
  }
  wheels(truck, .95, 3.25);
  return truck;
}

function yacht() {
  const boat = new THREE.Group();
  boat.name = 'Docked motor yacht';
  const navy = finish('#183a54', { roughness: .32, metalness: .18 });
  const teak = finish('#a77b55');
  shell(boat, navy, [
    section(-3.53, 1.05, -.34, .66, 1.05, .74), section(-2.48, 1.30, -.49, .74, 1.27, .86),
    section(.81, 1.26, -.46, .82, 1.24, .76), section(2.44, .80, -.29, .98, .78, .38),
    section(3.59, .055, .41, 1.16, .05, .023),
  ]);
  shell(boat, white, [
    section(-3.53, 1.055, .57, .72), section(-2.48, 1.305, .66, .80),
    section(.81, 1.265, .72, .89), section(2.44, .805, .87, 1.03),
    section(3.59, .060, 1.07, 1.17),
  ]);
  box(boat, teak, 0, .69, -2.73, 1.64, .09, 1.13);
  shell(boat, white, [
    section(-1.95, .96, .76, 1.30), section(-1.62, 1.0, .76, 1.70),
    section(.68, .88, .80, 1.72), section(1.45, .62, .87, 1.31),
  ]);
  shell(boat, windshield, [
    section(-1.58, .78, 1.59, 1.67), section(-1.31, .86, 1.62, 2.05),
    section(.30, .82, 1.65, 2.08), section(.98, .66, 1.64, 1.72),
  ]);
  box(boat, white, 0, 2.09, -.51, 1.68, .13, 1.82);
  box(boat, silver, 0, 2.32, -.68, .06, .41, .06);
  box(boat, white, 0, 2.53, -.68, .55, .066, .09);
  for (const side of [-1, 1]) {
    for (const z of [-1.46, -.60, .25]) box(boat, windshield, side * .99, 1.27, z, .045, .20, .47);
  }
  return boat;
}

function mooringLine(parent, start, end) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const middle = from.clone().lerp(to, .5);
  middle.y -= .14;
  const path = new THREE.QuadraticBezierCurve3(from, middle, to);
  mesh(parent, new THREE.TubeGeometry(path, 10, .026, 4, false), dark, 0, 0, 0);
}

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

const skinTone = finish('#d7a17e');
const hairTone = finish('#453329');
const personSphere = new THREE.SphereGeometry(1, 12, 8);
const limbShape = new THREE.CapsuleGeometry(.25, .5, 3, 8);
const vertical = new THREE.Vector3(0, 1, 0);
const limbDirection = new THREE.Vector3();

function makePerson(name, adult, color, trousers, longHair = false, dressColor) {
  const group = new THREE.Group();
  group.name = name;
  const outfit = finish(color);
  const legs = finish(trousers);
  function oval(surface, x, y, z, width, height, depth) {
    const part = mesh(group, personSphere, surface, x, y, z);
    part.scale.set(width, height, depth);
    return part;
  }
  const torso = oval(outfit, 0, .18, 0, adult && !longHair ? .23 : .184, .32, .13);
  const dress = dressColor ? finish(dressColor) : null;
  const skirt = dress && mesh(group, new THREE.CylinderGeometry(.145, .275, .45, 16), dress, 0, 0, 0);
  if (skirt) {
    skirt.name = 'Dress skirt';
    skirt.scale.z = .81;
  }
  const head = oval(skinTone, 0, .59, .016, .117, .143, .108);
  const hair = oval(hairTone, 0, .648, -.033, .121, .108, .099);
  const ponytail = longHair ? oval(hairTone, 0, .48, -.137, .067, .14, .059) : null;
  const limbs = Array.from({ length: 8 }, (_, i) =>
    mesh(group, limbShape, i < 4 ? skinTone : legs, 0, 0, 0));
  const shoes = [-1, 1].map(() => oval(white, 0, 0, 0, .065, .047, .106));
  group.scale.setScalar(adult ? 1 : .66);

  function segment(part, from, to, radius) {
    limbDirection.set(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    part.position.set((from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2);
    part.scale.set(radius * 4, limbDirection.length(), radius * 4);
    part.quaternion.setFromUnitVectors(vertical, limbDirection.normalize());
  }

  function pose(action, phase = 0) {
    const seated = action === 'seat' || action === 'swing';
    const reclined = action === 'lounge';
    const swimming = action === 'swim';
    const hip = reclined ? .14 : seated ? .09 : swimming ? -.06 : .81;
    const tilt = reclined ? -.56 : swimming ? 1.39 : 0;
    torso.position.set(0, hip + Math.cos(tilt) * .22, Math.sin(tilt) * .22);
    torso.rotation.x = tilt;
    if (skirt) {
      skirt.visible = !swimming;
      torso.material = swimming ? outfit : dress;
      skirt.position.set(0, hip + (seated || reclined ? .035 : -.09), seated || reclined ? .185 : .007);
      skirt.rotation.x = seated || reclined ? -1.40 : .035 * Math.sin(phase);
    }
    head.position.set(0, hip + Math.cos(tilt) * .62 + (swimming ? .09 : 0), Math.sin(tilt) * .62 + .025);
    hair.position.copy(head.position).add(new THREE.Vector3(0, .055, -.045));
    if (ponytail) ponytail.position.copy(head.position).add(new THREE.Vector3(0, -.11, -.12));

    for (let i = 0; i < 2; i++) {
      const side = i * 2 - 1;
      const walking = action === 'walk';
      const cycle = (phase + i * .5) % 1;
      const swing = THREE.MathUtils.clamp((cycle - .57) / .43, 0, 1);
      const travel = walking ? (cycle < .57 ? 1 - 2 * cycle / .57 : -Math.cos(swing * Math.PI)) : 0;
      const lift = walking ? Math.sin(swing * Math.PI) : 0;
      const shoulder = [side * .177, hip + Math.cos(tilt) * .38, Math.sin(tilt) * .38];
      let elbow = [side * .22, hip + .14, -travel * .13];
      let hand = [side * .22, hip - .055, -travel * .24 + .02];
      let knee = [side * .094, hip - .41 + lift * .16, travel * .29 + .06];
      let foot = [side * .105, .055 + lift * .24, travel * .46];
      if (seated || reclined || swimming) {
        knee = [side * .10, reclined ? .115 : swimming ? -.13 : .02,
          reclined || seated ? .34 : -.30];
        foot = [side * .105, reclined ? .064 : swimming ? -.17 : -.31,
          reclined ? .70 : swimming ? -.61 : .43];
      }
      if (reclined) {
        elbow = [side * .25, .23, -.10];
        hand = [side * .22, .20, .17];
      } else if (swimming) {
        const stroke = phase + i * Math.PI;
        elbow = [side * .29, .02 + .095 * Math.sin(stroke), .50 + .17 * Math.cos(stroke)];
        hand = [side * .31, .02 + .12 * Math.sin(stroke), .65 + .24 * Math.cos(stroke)];
      } else if (action === 'swing' || action === 'jump' || action === 'fish' || action === 'seat') {
        const raised = action === 'swing' || action === 'jump';
        elbow = [side * .26, hip + (raised ? .33 : .19), .15];
        hand = [side * .28, hip + (raised ? .49 : .17), action === 'fish' ? .36 : .26];
      }
      segment(limbs[i * 2], shoulder, elbow, .058);
      segment(limbs[i * 2 + 1], elbow, hand, .048);
      segment(limbs[4 + i * 2], [side * .10, hip, 0], knee, .082);
      segment(limbs[5 + i * 2], knee, foot, .063);
      shoes[i].position.set(foot[0], foot[1] - .008, foot[2] + .038);
    }
  }
  return { group, pose };
}

export function populateFamily(site, estateDetails, groundAt, waterline, pool, random = Math.random) {
  const { playground, boat } = estateDetails;
  const joey = makePerson('JOEY', true, '#465d81', '#343e46');
  const sarah = makePerson('SARAH', true, '#356d88', '#c99476', true, '#326fc0');
  const girl = makePerson('小女孩', false, '#c13238', '#d29b79', true, '#c52c3b');
  const family = [joey, sarah, girl];

  const wood = finish('#886746');
  const cushion = finish('#f2e8d4');
  const deck = finish('#d5c6ab');
  const chairs = [3.72, 4.92, 6.12].map((z, index) => {
    const chair = new THREE.Group();
    chair.name = 'Pool lounger ' + (index + 1);
    chair.position.set(pool.x + pool.width / 2 + 1.28, 1.33, z);
    chair.rotation.y = -Math.PI / 2;
    site.add(chair);
    box(chair, wood, 0, .115, .08, .71, .20, 1.72);
    box(chair, cushion, 0, .259, .31, .65, .139, 1.23);
    box(chair, cushion, 0, .397, -.47, .65, .135, .73).rotation.x = .56;
    return chair;
  });
  box(site, deck, chairs[0].position.x, 1.225, 4.92, 2.12, .21, 3.77);

  function set(person, parent, x, y, z, heading, action) {
    parent.add(person.group);
    person.group.position.set(x, y, z);
    person.group.rotation.y = heading;
    person.group.userData.activity = action;
    person.pose(action);
  }
  function chairPose(person, seat) {
    set(person, chairs[seat], 0, .33, -.02, 0, 'lounge');
  }

  const updates = [];
  if (random() < .22) {
    family.forEach((person, index) => {
      set(person, site, 0, 0, 0, Math.PI / 2, 'walk');
      updates.push(time => {
        const angle = time * .052;
        const travel = Math.sin(angle);
        const x = 14 + 11.5 * travel + index * 1.15;
        const z = waterline(x) - 2.65 - index * .28;
        person.group.position.set(x, groundAt(x, z), z);
        const direction = Math.cos(angle) >= 0 ? 1 : -1;
        person.group.rotation.y = Math.atan2(direction, (waterline(x + .5) - waterline(x - .5)) * direction);
        const distance = 11.5 * (2 * Math.floor((angle + Math.PI / 2) / Math.PI) + travel * direction);
        person.pose('walk', distance / (1.30 * person.group.scale.x) + index * .18);
      });
    });
  } else {
    const joeyActivity = Math.floor(random() * 3);
    const sarahActivity = Math.floor(random() * 3);
    const girlActivity = Math.floor(random() * 3);
    if (joeyActivity === 0) {
      set(joey, boat, -.15, 1.035, 2.42, 0, 'fish');
      const rod = mesh(boat, new THREE.CylinderGeometry(.013, .024, 1.68, 8), dark, .13, 2.38, 3.54);
      rod.rotation.x = 1.12;
      mooringLine(boat, [.13, 2.745, 4.30], [.14, .045, 4.69]);
    } else if (joeyActivity === 1) {
      set(joey, site, -10.80, 0, 4.8, 0, 'walk');
      updates.push(time => {
        const angle = time * .38;
        const travel = Math.sin(angle);
        const z = 4.35 + 1.10 * travel;
        joey.group.position.set(-10.6, groundAt(-10.6, z), z);
        const direction = Math.cos(angle) >= 0 ? 1 : -1;
        joey.group.rotation.y = direction > 0 ? 0 : Math.PI;
        const distance = 1.10 * (2 * Math.floor((angle + Math.PI / 2) / Math.PI) + travel * direction);
        joey.pose('walk', distance / 1.30);
      });
    } else {
      chairPose(joey, 0);
    }

    if (sarahActivity === 0) {
      set(sarah, site, pool.x, 1.46, pool.z, Math.PI / 2, 'swim');
      updates.push(time => {
        sarah.group.position.x = pool.x + (pool.width / 2 - 1.12) * Math.sin(time * .32);
        sarah.group.position.y = 1.46 + .027 * Math.sin(time * 5);
        sarah.group.rotation.y = Math.cos(time * .32) >= 0 ? Math.PI / 2 : -Math.PI / 2;
        sarah.pose('swim', time * 5);
      });
    } else if (sarahActivity === 1) {
      set(sarah, site, 3.42, 4.13, 2.26, -.24, 'stand');
    } else {
      chairPose(sarah, 2);
    }

    if (girlActivity === 0) {
      const { trampoline, matHeight } = playground;
      set(girl, trampoline, 0, matHeight, 0, .3, 'jump');
      updates.push(time => {
        girl.group.position.y = matHeight + Math.max(0, Math.sin(time * 3.5)) * .36;
      });
    } else if (girlActivity === 1) {
      const seat = playground.swingSeats[0];
      set(girl, seat, 0, -1.68, .04, 0, 'swing');
      updates.push(time => {
        seat.rotation.x = -.47 * Math.sin(time * 2.15);
      });
    } else {
      set(girl, playground.slide, 0, 1.18, .23, 0, 'seat');
      updates.push(time => {
        const travel = THREE.MathUtils.smoothstep(time % 4.1, .30, 2.45);
        girl.group.position.set(0, 1.18 - 1.01 * travel, .23 + 1.43 * travel);
      });
    }
  }

  function update(time) {
    for (const step of updates) step(time);
  }
  update(0);
  return { update, girl: girl.group };
}

export function addGardenDog(estate, groundAt) {
  const dog = new THREE.Group();
  dog.name = 'Garden dog';
  estate.add(dog);

  const coat = finish('#b17542');
  const muzzle = finish('#e0b887');
  const collar = finish('#477984');
  function oval(parent, material, x, y, z, sx, sy, sz) {
    const part = mesh(parent, personSphere, material, x, y, z);
    part.scale.set(sx, sy, sz);
    return part;
  }

  oval(dog, coat, 0, .50, 0, .225, .25, .49);
  oval(dog, muzzle, 0, .49, .28, .18, .22, .22);
  oval(dog, collar, 0, .65, .32, .177, .058, .158).rotation.x = .42;
  oval(dog, coat, 0, .79, .43, .18, .175, .21);
  oval(dog, muzzle, 0, .725, .605, .123, .089, .155);
  oval(dog, dark, 0, .747, .728, .053, .044, .037);

  const legs = [];
  for (const side of [-1, 1]) {
    oval(dog, dark, side * .117, .818, .548, .026, .029, .024);
    oval(dog, coat, side * .15, .76, .409, .068, .154, .077).rotation.z = side * .29;
    for (const end of [-1, 1]) {
      const leg = new THREE.Group();
      leg.position.set(side * .145, .41, end * .27);
      dog.add(leg);
      oval(leg, coat, 0, -.145, 0, .062, .185, .063);
      oval(leg, muzzle, 0, -.31, .032, .063, .056, .095);
      legs.push({ leg, phase: side === end ? 0 : Math.PI });
    }
  }
  const tail = new THREE.Group();
  tail.position.set(0, .59, -.40);
  dog.add(tail);
  oval(tail, coat, 0, .12, -.14, .052, .060, .19).rotation.x = .58;

  // Loop around the rear lawn and through the open lawn beside the garden beds.
  const waypoints = [
    [-10.1, -6.7], [-9.4, -8.2], [-8.4, -10.0], [-8.8, -12.35], [-5.8, -12.95],
    [-2.6, -12.55], [1.3, -12.9], [5.0, -12.15], [8.8, -11.2], [12.9, -11.3],
    [15.9, -10.5], [16.2, -7.5], [12.3, -6.2], [9.75, -6.5], [7.3, -8.25],
    [4.4, -7.0], [1.5, -7.1], [-.8, -8.0], [-3.2, -6.7], [-6.3, -7.15], [-8.9, -6.35],
  ];
  const route = new THREE.CatmullRomCurve3(
    waypoints.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal',
  );
  const routeLength = route.getLength();
  const position = new THREE.Vector3();
  const tangent = new THREE.Vector3();

  function update(time) {
    const distance = time * 1.9;
    const progress = (distance % routeLength) / routeLength;
    route.getPointAt(progress, position);
    route.getTangentAt(progress, tangent);
    const phase = distance * 8;
    dog.position.set(position.x, groundAt(position.x, position.z) + .035 * (1 - Math.cos(phase * 2)), position.z);
    dog.rotation.y = Math.atan2(tangent.x, tangent.z);
    for (const { leg, phase: offset } of legs) leg.rotation.x = Math.sin(phase + offset) * .64;
    tail.rotation.y = Math.sin(time * 10) * .42;
  }
  update(0);
  return update;
}
