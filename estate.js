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
  const skin = finish('#d4a180');
  const hair = finish('#50392e');
  const pole = new THREE.CylinderGeometry(1, 1, 1, 10);
  const sphere = new THREE.SphereGeometry(1, 12, 8);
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

  const girl = new THREE.Group();
  girl.name = 'Girl on trampoline';
  girl.position.set(0, matHeight, 0);
  trampoline.add(girl);
  box(girl, peach, 0, .52, 0, .29, .31, .19);
  mesh(girl, new THREE.CylinderGeometry(.13, .205, .19, 12), peach, 0, .32, 0);
  mesh(girl, sphere, skin, 0, .78, .015).scale.set(.119, .143, .117);
  mesh(girl, sphere, hair, 0, .84, -.041).scale.set(.123, .108, .104);
  mesh(girl, sphere, hair, .1, .755, -.12).scale.set(.067, .102, .059);
  for (const side of [-1, 1]) {
    beam(girl, skin, [side * .125, .61, 0], [side * .34, .74, .05], .039);
    beam(girl, skin, [side * .09, .29, 0], [side * .10, .075, .018], .048);
    box(girl, white, side * .10, .035, .052, .12, .07, .16);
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
  for (const seat of [-.61, .61]) {
    for (const offset of [-.22, .22]) {
      beam(swing, silver, [seat + offset, .55, .06], [seat + offset, 2.20, 0], .012);
    }
    box(swing, yellow, seat, .53, .06, .52, .08, .27);
  }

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

  return time => {
    const jump = Math.sin(time * 3.5);
    girl.position.y = matHeight + Math.max(0, jump) * .36;
  };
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
  const updatePlayground = createPlayground(estate, groundAt);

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
  return { estate, harbor, updatePlayground };
}
