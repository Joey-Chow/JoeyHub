import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createVilla } from './models/villa.js?v=gable-roof-1';
import { createEstateDetails } from './models/estate.js?v=taller-trees-1';
import { loadGardenTrees } from './models/trees.js?v=taller-trees-1';
import { populateFamily } from './models/family.js?v=joey-navigation-1';
import { addGardenDog } from './models/dog.js';
import { createCoast } from './scene/coast.js?v=low-shore-1';
import { loadMountains } from './scene/mountains.js?v=inland-coast-1';
import { createSky } from './scene/sky.js';
import { bindRoomLook } from './interactions/room-look.js?v=2';
import { bindHotspots } from './interactions/hotspot.js?v=joey-navigation-1';

const scene = new THREE.Scene();
const hint = document.querySelector('#hint');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true });
} catch {
  hint.textContent = '此设备无法启动 WebGL，请使用支持 WebGL 2 的浏览器。';
  throw new Error(hint.textContent);
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.querySelector('#scene').append(renderer.domElement);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 360);
const controls = new OrbitControls(camera, renderer.domElement);
const roomLook = bindRoomLook(renderer.domElement, camera);
controls.enableDamping = true;
controls.minDistance = 6;
controls.maxDistance = 70;
controls.maxPolarAngle = Math.PI * 0.49;
controls.enablePan = false;
const views = {
  coast: [[14, 17, 43], [0, 13.2, 1]],
  garden: [[-24, 11, 9], [-12.2, 4.85, -4.4]],
  terrace: [[-14, 8, 14], [-4, 5.45, 1.6]],
};
camera.position.set(...views.coast[0]);
controls.target.set(...views.coast[1]);
let destination;
let currentView = 'coast';
const rooms = {
  livingRoom: {
    label: '客厅',
    position: [-6.13, 2.99, 1.30],
    focus: [-5.96, 2.17, -2.14],
    portraitFocus: [-6.33, 2.18, -2.52],
  },
  bedroom: {
    label: '主卧',
    position: [2.24, 8.09, -4.07],
    focus: [-1.09, 7.24, -2.00],
    portraitFocus: [-1.65, 7.24, -2.42],
  },
  violaRoom: {
    label: 'Viola 的房间',
    position: [-4.00, 5.78, .59],
    focus: [-5.80, 5.04, -4.06],
  },
};
for (const room of Object.values(rooms)) room.status = '正在加载家具…';
controls.addEventListener('start', () => { destination = undefined; });
document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => {
    const nextView = button.dataset.view;
    const wasIndoors = Boolean(rooms[currentView]);
    currentView = nextView;
    const room = rooms[currentView];
    document.body.classList.toggle('indoor-view', Boolean(room));
    controls.enabled = !room;
    if (room) {
      destination = undefined;
      positionRoomCamera(room);
      roomLook.enter(room.label);
      hint.textContent = room.status;
    } else {
      const view = views[currentView].map(value => new THREE.Vector3(...value));
      if (wasIndoors) {
        roomLook.exit();
        camera.position.copy(view[0]);
        controls.target.copy(view[1]);
        destination = undefined;
      } else {
        destination = view;
      }
      hint.textContent = exteriorHint;
    }
    resize();
    document.querySelectorAll('[data-view]').forEach(item =>
      item.setAttribute('aria-pressed', String(item === button)));
  });
});

const sky = createSky(scene);
const ambient = new THREE.HemisphereLight('#e8f4ef', '#6e675c', 2.1);
scene.add(ambient);
const sun = new THREE.DirectionalLight('#ffe5bc', 3);
sun.position.set(-14, 22, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20 });
sun.shadow.normalBias = 0.025;
scene.add(sun);

const material = color => new THREE.MeshStandardMaterial({ color });
const stone = material('#b9afa0');
const cedar = material('#9e6844');
const concrete = material('#e6dfcc');
const dark = material('#293539');
const site = new THREE.Group();
site.position.y = 1.6;
scene.add(site);
function mesh(geometry, surface, x, y, z, shadows = true, parent = scene) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(x, y, z);
  object.castShadow = shadows;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}
function box(width, height, depth, surface, x, y, z) {
  return mesh(new THREE.BoxGeometry(width, height, depth), surface, x, y, z, true, site);
}
const { water, waterline, groundAt } = createCoast(scene, site.position.y);
const estateDetails = createEstateDetails(groundAt);
site.add(estateDetails.estate);
scene.add(estateDetails.harbor);

box(15, .24, 8.4, concrete, -1.8, 1.28, -1.55);
const villa = createVilla();
site.add(villa.group);
// The entry platform turns through the garden gate and meets the pier boards.
const walkX = -3.8;
const walkWidth = 1.8;
const walkStart = 7;
const plankDepth = .535;
const boardwalkHeight = z => THREE.MathUtils.lerp(1.39, -1.02, THREE.MathUtils.smoothstep(z, walkStart, 14));
const deckJoint = material('#805537');
function entryDeck(left, right, near, far) {
  const width = right - left;
  const depth = far - near;
  const x = (left + right) / 2;
  box(width, .22, depth, deckJoint, x, 1.328, (near + far) / 2);
  const rows = Math.ceil(depth / .24);
  const pitch = depth / rows;
  for (let row = 0; row < rows; row++) {
    box(width, .036, pitch - .008, cedar, x, 1.442, near + (row + .5) * pitch);
  }
}
const deckRight = walkX + walkWidth / 2;
const deckTurn = 4.55;
entryDeck(-8.765, deckRight, 1.85, deckTurn);
entryDeck(walkX - walkWidth / 2, deckRight, deckTurn, walkStart - plankDepth / 2);
for (let i = 0; i < 8; i++) box(.68, .08, .33, stone, 11.0 + i * .53, 1.23, 2.67 + i * .24);
// The boardwalk descends from the rock shelf to the sand, then becomes a pier.
for (let i = 0; i < 28; i++) {
  const z = walkStart + i * .53;
  box(walkWidth, .14, plankDepth, cedar, walkX, boardwalkHeight(z), z);
}
for (const x of [walkX - .68, walkX + .68]) {
  for (const z of [9.8, 11.2, 13, 15.2, 17.3, 19.4, 21.2]) {
    const top = boardwalkHeight(z);
    const base = -2.1;
    box(.16, top - base, .16, dark, x, (top + base) / 2, z);
  }
}
const terraceLights = [-6.8, -2.6].map(x => {
  const light = new THREE.PointLight('#ffc481', 0, 7);
  light.position.set(x, 2.55, 3.2);
  site.add(light);
  return light;
});
const poolX = 4.35;
const poolZ = 4.88;
const poolWidth = 7.65;
const poolDepth = 3.32;
const coping = .22;
const poolWater = new THREE.MeshStandardMaterial({
  color: '#48b7c9', metalness: .18, roughness: .21,
});
box(poolWidth, .16, poolDepth, poolWater, poolX, 1.32, poolZ);
for (const side of [-1, 1]) {
  box(poolWidth + 2 * coping, .25, coping, concrete,
    poolX, 1.36, poolZ + side * (poolDepth + coping) / 2);
  box(coping, .25, poolDepth, concrete,
    poolX + side * (poolWidth + coping) / 2, 1.36, poolZ);
}
const poolTile = material('#80bcc3');
for (let step = 0; step < 3; step++) {
  box(1.25, .065, .23, poolTile, poolX - poolWidth / 2 + .78,
    1.402 + .019 * step, poolZ + poolDepth / 2 - .13 - .23 * step);
}

const { update: updateFamily, girl, joey } = populateFamily(site, estateDetails, groundAt, waterline, {
  x: poolX, z: poolZ, width: poolWidth,
});

const updateDog = addGardenDog(estateDetails.estate, groundAt);
const gallery = document.querySelector('#viola-gallery');
const galleryButton = document.querySelector('#open-viola-gallery');
const joeyLink = document.querySelector('#open-joey');
const updateInteractionCue = bindHotspots({
  scene, camera, canvas: renderer.domElement,
  isPaused: () => gallery.open || Boolean(rooms[currentView]),
  hotspots: [
    {
      target: girl,
      cue: document.querySelector('#girl-interaction-cue'),
      activate: () => galleryButton.click(),
    },
    {
      target: joey,
      cue: document.querySelector('#joey-interaction-cue'),
      activate: () => joeyLink.click(),
    },
  ],
});

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gardenTrees = loadGardenTrees(estateDetails.estate, estateDetails.garden);

let exteriorHint = '正在加载雪山和庭院树木…';
hint.textContent = exteriorHint;
Promise.all([loadMountains(scene), gardenTrees]).then(groups => {
  const results = groups.flat();
  const failures = results.filter(result => result.status === 'rejected');
  failures.forEach(result => console.error('JoeyHub 模型加载失败', result.reason));
  exteriorHint = failures.length ? '部分模型加载失败，请刷新重试。' : '拖动旋转 · 滚轮或双指缩放';
  if (!rooms[currentView]) hint.textContent = exteriorHint;
});
for (const [view, room] of Object.entries(rooms)) {
  villa[view].loadFurniture().then(results => {
    const failed = results.filter(result => result.status === 'rejected');
    failed.forEach(result => console.error(room.label + '家具加载失败', result.reason));
    room.status = failed.length ? '部分家具加载失败，请刷新页面重试。' : '拖动或按方向键环顾' + room.label;
    if (currentView === view) hint.textContent = room.status;
  });
}


document.querySelector('#light').addEventListener('click', event => {
  const night = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  event.currentTarget.setAttribute('aria-pressed', String(night));
  sky.setNight(night);
  water.uniforms.tint.value.set(night ? '#142e41' : '#245f68');
  ambient.intensity = night ? .75 : 2.1;
  sun.intensity = night ? .42 : 3;
  terraceLights.forEach(light => { light.intensity = night ? 16 : 0; });
  villa.setNight(night);
});
function positionRoomCamera({ position, focus, portraitFocus = focus }) {
  camera.position.set(...position).add(site.position);
  const target = innerWidth < innerHeight ? portraitFocus : focus;
  camera.lookAt(new THREE.Vector3(...target).add(site.position));
}
function resize() {
  camera.aspect = innerWidth / innerHeight;
  const indoors = Boolean(rooms[currentView]);
  const halfFov = indoors ? 31 : 26;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(
    Math.tan(THREE.MathUtils.degToRad(halfFov)) / Math.max(.58, Math.min(1, camera.aspect))
  ));
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();
renderer.setAnimationLoop(milliseconds => {
  const seconds = reducedMotion ? 0 : milliseconds / 1000;
  water.uniforms.time.value = seconds;
  if (!reducedMotion) {
    updateFamily(seconds);
    updateDog(seconds);
  }
  if (destination) {
    const [position, focus] = destination;
    const blend = reducedMotion ? 1 : .065;
    camera.position.lerp(position, blend);
    controls.target.lerp(focus, blend);
    if (camera.position.distanceTo(position) + controls.target.distanceTo(focus) < .025) destination = undefined;
  }
  if (controls.enabled) controls.update();
  renderer.render(scene, camera);
  updateInteractionCue(milliseconds);
});
