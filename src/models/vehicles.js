import * as THREE from 'three';
import { box, dark, finish, mesh, silver, white } from './primitives.js';

const tireGeometry = new THREE.CylinderGeometry(.35, .35, .22, 20);
const rimGeometry = new THREE.CylinderGeometry(.22, .22, .024, 16);
const windshield = finish('#233c46', { metalness: .42, roughness: .17 });
const red = finish('#9f2930', { emissive: '#701017', emissiveIntensity: .24 });
const headlight = finish('#d9f6ff', { emissive: '#c2ebff', emissiveIntensity: .35 });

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

export function modelY() {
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

export function pickup() {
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

export function yacht() {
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

export function mooringLine(parent, start, end) {
  const from = new THREE.Vector3(...start);
  const to = new THREE.Vector3(...end);
  const middle = from.clone().lerp(to, .5);
  middle.y -= .14;
  const path = new THREE.QuadraticBezierCurve3(from, middle, to);
  mesh(parent, new THREE.TubeGeometry(path, 10, .026, 4, false), dark, 0, 0, 0);
}
