import * as THREE from 'three';
import { box, dark, finish, mesh, white } from './primitives.js';

import { mooringLine } from './vehicles.js';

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
