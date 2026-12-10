import * as THREE from 'three';
import { dark, finish, mesh } from './primitives.js';

const dogSphere = new THREE.SphereGeometry(1, 12, 8);

export function addGardenDog(estate, groundAt) {
  const dog = new THREE.Group();
  dog.name = 'Garden dog';
  estate.add(dog);

  const coat = finish('#b17542');
  const muzzle = finish('#e0b887');
  const collar = finish('#477984');
  function oval(parent, material, x, y, z, sx, sy, sz) {
    const part = mesh(parent, dogSphere, material, x, y, z);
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
