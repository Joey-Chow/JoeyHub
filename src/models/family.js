import * as THREE from 'three';
import { box, dark, finish, mesh } from './primitives.js';

import { mooringLine } from './vehicles.js';

import { makeFamilyMember } from './custom-character.js';

export function populateFamily(site, estateDetails, groundAt, waterline, pool, random = Math.random) {
  const { playground, boat } = estateDetails;
  const joey = makeFamilyMember('joey');
  const sarah = makeFamilyMember('sarah');
  const girl = makeFamilyMember('viola');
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

  const updates = [time => family.forEach(person => {
    if (person.group.userData.activity === 'stand') person.pose('stand', time * .5);
  })];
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
  return { update, girl: girl.group, joey: joey.group };
}
