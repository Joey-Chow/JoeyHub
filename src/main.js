import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createVilla } from './models/villa.js';
import { createEstateDetails } from './models/estate.js';
import { populateFamily } from './models/family.js';
import { addGardenDog } from './models/dog.js';
import { createCoast } from './scene/coast.js';
import { loadMountains } from './scene/mountains.js';
import { bindHotspot } from './interactions/hotspot.js';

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
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 240);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.minDistance = 6;
controls.maxDistance = 70;
controls.maxPolarAngle = Math.PI * 0.49;
controls.enablePan = false;
const views = {
  coast: [[14, 17, 43], [0, 7.1, 1]],
  garden: [[-24, 11, 9], [-12.2, 4.2, -4.4]],
  terrace: [[-13, 7.5, 13], [-4, 4, 1.6]],
};
camera.position.set(...views.coast[0]);
controls.target.set(...views.coast[1]);
let destination;
controls.addEventListener('start', () => { destination = undefined; });
document.querySelectorAll('[data-view]').forEach(button => {
  button.addEventListener('click', () => {
    destination = views[button.dataset.view].map(value => new THREE.Vector3(...value));
    document.querySelectorAll('[data-view]').forEach(item =>
      item.setAttribute('aria-pressed', String(item === button)));
  });
});

const daySky = '#b9ccd4';
const sky = new THREE.Color(daySky);
scene.background = sky;
scene.fog = new THREE.FogExp2(sky, 0.0065);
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
box(5.8, .24, 2.2, cedar, -4.7, 1.34, 3.7);
for (let i = 0; i < 8; i++) box(.68, .08, .33, stone, 11.0 + i * .53, 1.23, 2.67 + i * .24);
// The boardwalk descends from the rock shelf to the sand, then becomes a pier.
for (let i = 0; i < 28; i++) {
  const z = 7 + i * .53;
  const y = THREE.MathUtils.lerp(1.3, -1.02, THREE.MathUtils.smoothstep(z, 7, 14));
  box(1.8, .14, .535, cedar, -3.8, y, z);
}
for (const x of [-4.48, -3.12]) {
  for (const z of [9.8, 11.2, 13, 15.2, 17.3, 19.4, 21.2]) {
    const top = THREE.MathUtils.lerp(1.3, -1.02, THREE.MathUtils.smoothstep(z, 7, 14));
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

const { update: updateFamily, girl } = populateFamily(site, estateDetails, groundAt, waterline, {
  x: poolX, z: poolZ, width: poolWidth,
});

const updateDog = addGardenDog(estateDetails.estate, groundAt);
const gallery = document.querySelector('#viola-gallery');
const galleryButton = document.querySelector('#open-viola-gallery');
const updateInteractionCue = bindHotspot({
  scene, camera, canvas: renderer.domElement, target: girl,
  interactionCue: document.querySelector('#girl-interaction-cue'),
  isPaused: () => gallery.open,
  activate: () => galleryButton.click(),
});

hint.textContent = '正在加载雪山…';
loadMountains(scene).then(results => {
  const failures = results.filter(result => result.status === 'rejected');
  failures.forEach(result => console.error('JoeyHub 模型加载失败', result.reason));
  hint.textContent = failures.length ? '部分模型加载失败，请刷新重试。' : '拖动旋转 · 滚轮或双指缩放';
});

document.querySelector('#light').addEventListener('click', event => {
  const night = event.currentTarget.getAttribute('aria-pressed') !== 'true';
  event.currentTarget.setAttribute('aria-pressed', String(night));
  sky.set(night ? '#203748' : daySky);
  scene.fog.color.copy(sky);
  water.uniforms.tint.value.set(night ? '#142e41' : '#245f68');
  ambient.intensity = night ? .75 : 2.1;
  sun.intensity = night ? .42 : 3;
  terraceLights.forEach(light => { light.intensity = night ? 16 : 0; });
  villa.setNight(night);
});
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(
    Math.tan(THREE.MathUtils.degToRad(26)) / Math.max(.58, Math.min(1, camera.aspect))
  ));
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener('resize', resize);
resize();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  controls.update();
  renderer.render(scene, camera);
  updateInteractionCue(milliseconds);
});
