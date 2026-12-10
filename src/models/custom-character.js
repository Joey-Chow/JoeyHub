import * as THREE from 'three';
import { box, finish, mesh } from './primitives.js';

const sphere = new THREE.SphereGeometry(1, 18, 12);
const cylinder = new THREE.CylinderGeometry(1, 1, 1, 16);
const styles = {
  joey: { name: 'JOEY', scale: 1, width: .225, head: .115, skin: '#c98f6a', shirt: '#202126', legs: '#182a46' },
  sarah: { name: 'SARAH', scale: .94, width: .174, head: .106, skin: '#e7b798', shirt: '#5143b4', legs: '#25242b' },
  viola: { name: 'Viola', scale: .70, width: .169, head: .137, skin: '#e2ad8d', shirt: '#a6c9dc', legs: '#e2ad8d' },
};

function oval(parent, material, x, y, z, width, height, depth) {
  const part = mesh(parent, sphere, material, x, y, z);
  part.scale.set(width, height, depth);
  return part;
}

function joint(parent, name, x, y, z) {
  const bone = new THREE.Bone();
  bone.name = name;
  bone.position.set(x, y, z);
  parent.add(bone);
  return bone;
}

function dressGeometry(width, child) {
  const rows = child ? [[0, .92], [-.24, 1.09], [-.27, 1.18], [-.42, 1.33]] :
    [[0, .76], [-.10, 1.04], [-.26, 1.23], [-.43, 1.36]];
  const positions = [], colors = [], indices = [];
  const palette = (child ? ['#b5dbeb', '#f1bfd5', '#a8ace4', '#76bac1', '#ecd37c', '#e8e0ec'] :
    ['#5143b4', '#5646c3', '#47369d']).map(color => new THREE.Color(color));
  const sides = 48;
  rows.forEach(([y, flare], row) => {
    for (let i = 0; i <= sides; i++) {
      const angle = i / sides * Math.PI * 2;
      const fold = 1 + .075 * Math.cos(angle * 10);
      positions.push(Math.cos(angle) * width * flare * fold, y, Math.sin(angle) * width * flare * fold * .75);
      const color = palette[(child ? Math.floor((i + row * 5) / 3) + Math.floor(i / 9) : i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0) % palette.length];
      colors.push(color.r, color.g, color.b);
      if (row && i) {
        const k = row * (sides + 1) + i;
        indices.push(k - sides - 2, k - sides - 1, k - 1, k - sides - 1, k, k - 1);
      }
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function makeFamilyMember(role) {
  const style = styles[role];
  const isJoey = role === 'joey';
  const isViola = role === 'viola';
  const group = new THREE.Group();
  group.name = style.name;
  group.scale.setScalar(style.scale);
  const skin = finish(style.skin);
  const hair = finish(isViola ? '#55382c' : '#221d1a', { roughness: .87 });
  const shirt = finish(style.shirt, { roughness: .97 });
  const legs = finish(style.legs, { roughness: .93 });
  const sneaker = finish('#ece9e2');
  const outsole = finish('#c7c8c4');
  const eyes = finish('#2b201b');
  const darkFabric = finish('#252329');
  const lips = finish('#a6655b');
  const pelvis = joint(group, 'Pelvis', 0, .79, 0);
  const torso = joint(pelvis, 'Spine', 0, 0, 0);
  oval(torso, shirt, 0, .235, 0, style.width, .278, isJoey ? .128 : .109);
  const neck = mesh(torso, cylinder, skin, 0, .49, .008);
  neck.scale.set(.046, .131, .042);
  const head = joint(torso, 'Head', 0, .53, 0);
  const h = style.head;
  oval(head, skin, 0, .136, .008, h, isViola ? .140 : .151, h * .88);
  oval(head, hair, 0, .22, -.019, h * 1.04, .094, h * .96);
  oval(head, hair, 0, .132, -.063, h, .124, .052);
  for (const side of [-1, 1]) {
    oval(head, skin, side * h * .96, .107, 0, .024, .037, .018);
    oval(head, eyes, side * h * .42, .141, h * .80, .019, .0085, .009);
    oval(head, hair, side * h * .40, .168, h * .78, .024, .004, .007).rotation.z = side * .13;
  }
  oval(head, skin, 0, .113, h * .91, .020, .023, .022);
  oval(head, lips, 0, .071, h * .76, .026, .006, .008);
  if (isJoey) {
    for (let i = 0; i < 5; i++) {
      oval(head, hair, -.076 + i * .036, .25 + .009 * (i % 3), .012, .036, .043, .064).rotation.z = -.22;
    }
    const print = finish('#dad9d2');
    for (let i = 0; i < 11; i++) {
      const x = (i % 3 - 1) * .05;
      const y = .12 + Math.floor(i / 3) * .075;
      const z = .114 * Math.sqrt(Math.max(.2, 1 - (x / .225) ** 2 - ((y - .235) / .278) ** 2));
      box(torso, print, x, y, z + .014, .026 + (i % 2) * .014, .044, .008).rotation.z = i % 2 ? .36 : -.26;
    }
    const strap = box(torso, darkFabric, .025, .23, .136, .035, .52, .024);
    strap.rotation.z = -.61;
    oval(torso, darkFabric, .225, .015, -.028, .118, .181, .078);
  } else if (isViola) {
    oval(head, hair, -.015, .268, -.015, .072, .064, .064);
    oval(head, hair, .067, .217, .067, .064, .038, .046).rotation.z = -.35;
    oval(head, finish('#e5c65f'), .047, .285, .009, .026, .011, .022);
  } else {
    for (const side of [-1, 1]) {
      oval(head, hair, side * .096, .075, -.002, .038, .168, .061).rotation.z = side * .08;
    }
    oval(head, hair, .054, .225, .056, .065, .037, .052).rotation.z = -.39;
  }

  let skirt;
  if (!isJoey) {
    const textile = finish('#ffffff', { vertexColors: true, side: THREE.DoubleSide, roughness: .96 });
    skirt = mesh(pelvis, dressGeometry(style.width, isViola), textile, 0, .146, .009);
    if (!isViola) {
      const belt = mesh(torso, cylinder, darkFabric, 0, .145, 0);
      belt.scale.set(.147, .046, .104);
      box(torso, finish('#aaa29a', { metalness: .35 }), .058, .146, .106, .033, .028, .009);
    }
  }

  const limbs = [-1, 1].map(side => {
    const arm = joint(torso, side < 0 ? 'Right upper arm' : 'Left upper arm', side * style.width * .86, .375, 0);
    const elbow = joint(arm, 'Elbow', 0, -.23, 0);
    const shoulderMaterial = shirt;
    const sleeve = isJoey ? .109 : isViola ? .155 : .26;
    oval(arm, shoulderMaterial, 0, -.056, 0, .067, sleeve, .066);
    oval(arm, skin, 0, -.156, 0, .047, .110, .044);
    oval(elbow, isJoey || isViola ? skin : shirt, 0, -.093, 0, .041, .111, .040);
    oval(elbow, skin, 0, -.208, .009, .041, .057, .030);

    const thigh = joint(pelvis, side < 0 ? 'Right thigh' : 'Left thigh', side * .079, 0, 0);
    const knee = joint(thigh, 'Knee', 0, -.35, 0);
    oval(thigh, legs, 0, -.156, 0, isJoey ? .082 : .061, .207, isJoey ? .078 : .064);
    oval(knee, isJoey ? skin : legs, 0, -.158, 0, .049, .168, .045);
    if (isJoey) oval(knee, legs, 0, -.016, 0, .073, .058, .073);
    const foot = joint(knee, 'Ankle', 0, -.339, 0);
    oval(foot, sneaker, 0, -.033, .043, .060, .053, .104);
    oval(foot, outsole, 0, -.077, .044, .062, .020, .106);
    return { side, arm, elbow, thigh, knee, foot };
  });

  function pose(activity, phase = 0) {
    const cycle = phase * Math.PI * 2;
    const walking = activity === 'walk';
    const seated = activity === 'seat' || activity === 'swing';
    const lounge = activity === 'lounge';
    const swimming = activity === 'swim';
    const jump = activity === 'jump';
    pelvis.position.set(0, seated || lounge ? .10 : swimming ? -.12 : .79 + (walking ? .016 * Math.abs(Math.sin(cycle)) : 0), swimming ? -.38 : 0);
    pelvis.rotation.set(swimming ? Math.PI * .49 : 0, 0, walking ? .025 * Math.sin(cycle) : 0);
    torso.rotation.set(lounge ? -.97 : walking ? .045 : swimming ? -.16 : 0, walking ? .07 * Math.sin(cycle) : 0, 0);
    head.rotation.set(swimming ? -.43 : activity === 'fish' ? .12 : 0, walking ? .06 * Math.sin(cycle) : .04, 0);
    if (skirt) {
      skirt.rotation.x = seated || lounge ? -1.32 : swimming ? -.18 : .045 * Math.sin(cycle);
      skirt.rotation.z = walking ? .068 * Math.sin(cycle) : 0;
    }
    for (const { side, arm, elbow, thigh, knee, foot } of limbs) {
      const stride = walking ? Math.sin(cycle) * side : 0;
      arm.rotation.set(swimming ? -.9 + .84 * Math.sin(phase + (side > 0 ? Math.PI : 0)) :
        activity === 'fish' ? -.76 : activity === 'swing' ? -.86 : jump ? -.57 : lounge ? -.17 : stride * .38, 0,
      side * (activity === 'swing' ? .44 : jump ? .48 : .13));
      elbow.rotation.x = swimming ? -.37 : activity === 'fish' ? -.72 : activity === 'swing' ? -.68 : -.13;
      thigh.rotation.x = lounge ? -1.46 : seated ? -1.37 : swimming ? .10 * Math.sin(phase * 1.8) * side : -.54 * stride;
      knee.rotation.x = seated ? 1.15 : lounge ? .20 : walking ? Math.max(0, stride) * .64 : .025;
      foot.rotation.x = seated ? -.15 : walking ? -.18 * stride : 0;
    }
  }

  pose('stand');
  return { group, pose };
}
