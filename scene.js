import * as THREE from 'three';
import { createVilla } from './villa.js';
import { addGardenDog, createEstateDetails, populateFamily } from './estate.js?v=garden-dog-1';
import { GLTFLoader } from './node_modules/three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from './node_modules/three/examples/jsm/controls/OrbitControls.js';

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
const water = new THREE.ShaderMaterial({
  uniforms: { time: {value: 0}, tint: {value: new THREE.Color('#245f68')} },
  vertexShader: `varying vec3 world;
  void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 world; uniform float time; uniform vec3 tint;
  void main(){
  float shore = 16.0 + 3.6 * sin(world.x * .055) + 1.5 * sin(world.x * .13);
  float depth = world.z - shore;
  float shallows = exp(-max(depth, 0.) * .25);
  float foam = exp(-abs(depth - .78 - sin(time * 1.1 + world.x * .14) * .55) * 3.8);
  float waves=sin(world.z*4.7+sin(world.x*.68+time)*1.8+time)+sin(world.z*10.2-world.x*.71-time)*.26;
  float glint=smoothstep(.63,1.19,waves)*.13;
  gl_FragColor=vec4(tint * (1. + shallows * .42) + vec3(glint * .38 + foam * .23),1.);
  #include <colorspace_fragment>
  }`,
});
mesh(new THREE.PlaneGeometry(400, 400), water, 0, -0.22, 0, false).rotation.x = -Math.PI / 2;
// The waterline formula is shared with the surf shader.
const waterline = x => 16 + 3.6 * Math.sin(x * .055) + 1.5 * Math.sin(x * .13);
const headland = x => Math.exp(-Math.pow((x + 1) / 19, 4));
function inlandHeight(x, z) {
  const foothills = THREE.MathUtils.smoothstep(-z, 10, 60);
  return 1.75 + 1.06 * headland(x) +
    foothills * (4.2 + 1.5 * Math.sin(x * .13 + z * .09) + Math.cos(z * .22));
}

const coastRows = [
  [-150, inlandHeight, '#365747'],
  [-90, inlandHeight, '#365747'],
  [-60, inlandHeight, '#3a5e48'],
  [-46, inlandHeight, '#3c5d45'],
  [-34, inlandHeight, '#416447'],
  [-24, inlandHeight, '#456647'],
  [-16, inlandHeight, '#476747'],
  [-10, inlandHeight, '#496a47'],
  [-5, inlandHeight, '#577350'],
  [1, inlandHeight, '#648054'],
  [x => 3.8 + 3.2 * headland(x), inlandHeight, '#64795a'],
  [x => 4.8 + 3.7 * headland(x), x => .82 + 1.65 * headland(x), '#77766a'],
  [x => 5.7 + 3.6 * headland(x), () => .49, '#c5ad84'],
  [x => waterline(x) - 2.2, () => .08, '#d8bc8c'],
  [x => waterline(x), () => -.22, '#aa9273'],
  [x => waterline(x) + 3.3, () => -.8, '#827968'],
];
const coastPositions = [];
const coastColors = [];
const coastIndices = [];
const coastColumns = 145;
for (const [depth, elevation, shade] of coastRows) {
  const color = new THREE.Color(shade);
  for (let column = 0; column < coastColumns; column++) {
    const x = (column - (coastColumns - 1) / 2) * 2;
    const z = typeof depth === 'function' ? depth(x) : depth;
    coastPositions.push(x, elevation(x, z), z);
    const variation = 1 + .04 * Math.sin(x * 1.7 + z * .8);
    coastColors.push(color.r * variation, color.g * variation, color.b * variation);
  }
}
for (let row = 1; row < coastRows.length; row++) {
  for (let column = 1; column < coastColumns; column++) {
    const topLeft = (row - 1) * coastColumns + column - 1;
    const bottomLeft = topLeft + coastColumns;
    coastIndices.push(topLeft, bottomLeft, topLeft + 1, topLeft + 1, bottomLeft, bottomLeft + 1);
  }
}
const coastline = new THREE.BufferGeometry();
coastline.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3));
coastline.setAttribute('color', new THREE.Float32BufferAttribute(coastColors, 3));
coastline.setIndex(coastIndices);
coastline.computeVertexNormals();
const terrain = mesh(coastline, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 0, 0, 0, false);
const groundRay = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
function groundAt(x, z) {
  groundRay.ray.origin.set(x, 20, z);
  return groundRay.intersectObject(terrain, false)[0].point.y - site.position.y;
}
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

// Instance the trunks and needles so the forest adds only four draw calls.
const trees = [];
for (let row = 0; row < 10; row++) {
  for (let column = -15; column <= 15; column++) {
    const x = column * 4.6 + Math.sin(column * 13.1 + row * 7.3) * 1.85;
    const z = -17 - row * 4.1 + Math.cos(column * 8.7 + row * 3.9) * 1.65;
    const size = .72 + .83 * (.5 + .5 * Math.sin(column * 9.1 + row * 16.7));
    trees.push([x, inlandHeight(x, z), z, size]);
  }
}
const treeParts = [
  [new THREE.CylinderGeometry(.095, .2, 1.9, 6), '#645043', .94],
  [new THREE.ConeGeometry(1.18, 2.2, 7), '#213f33', 1.95],
  [new THREE.ConeGeometry(.94, 2.15, 7), '#2d5040', 2.72],
  [new THREE.ConeGeometry(.67, 1.9, 7), '#3b5d48', 3.43],
];
const treeTransform = new THREE.Object3D();
for (const [geometry, color, height] of treeParts) {
  const forest = new THREE.InstancedMesh(geometry, material(color), trees.length);
  trees.forEach(([x, y, z, size], index) => {
    treeTransform.position.set(x, y + height * size - .15, z);
    treeTransform.rotation.y = x + z;
    treeTransform.scale.setScalar(size);
    treeTransform.updateMatrix();
    forest.setMatrixAt(index, treeTransform.matrix);
  });
  scene.add(forest);
}
const { update: updateFamily, girl } = populateFamily(site, estateDetails, groundAt, waterline, {
  x: poolX, z: poolZ, width: poolWidth,
});

const updateDog = addGardenDog(estateDetails.estate, groundAt);
const interactionCue = document.querySelector('#girl-interaction-cue');
const cueCenter = new THREE.Vector3();
const cueTop = new THREE.Vector3();
const cueBottom = new THREE.Vector3();
let hoverPointer;
let lastHoverCheck = -Infinity;

const canvas = renderer.domElement;
const picker = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const girlBounds = new THREE.Box3();
const girlCenter = new THREE.Vector3();
const hitAnchor = new THREE.Vector3();
const projectedAnchor = new THREE.Vector3();

function isGirlVisibleAt(distance) {
  picker.far = distance;
  const blocked = picker.intersectObjects(scene.children, true).some(item =>
    item.distance < distance - .015 && item.object.visible &&
    !item.object.material?.transparent && !girl.getObjectById(item.object.id));
  picker.far = Infinity;
  return !blocked;
}

function isNearGirl(event, rect) {
  girlBounds.setFromObject(girl).getCenter(girlCenter);
  const radius = event.pointerType === 'touch' ? 24 : 17;
  for (const height of [.24, .52, .82]) {
    hitAnchor.copy(girlCenter);
    hitAnchor.y = THREE.MathUtils.lerp(girlBounds.min.y, girlBounds.max.y, height);
    projectedAnchor.copy(hitAnchor).project(camera);
    if (Math.abs(projectedAnchor.x) > 1 || Math.abs(projectedAnchor.y) > 1 ||
        projectedAnchor.z < -1 || projectedAnchor.z > 1) continue;
    const x = rect.left + (projectedAnchor.x + 1) * rect.width / 2;
    const y = rect.top + (1 - projectedAnchor.y) * rect.height / 2;
    if (Math.hypot(event.clientX - x, event.clientY - y) > radius) continue;
    pointer.set(projectedAnchor.x, projectedAnchor.y);
    picker.setFromCamera(pointer, camera);
    if (isGirlVisibleAt(hitAnchor.distanceTo(picker.ray.origin))) return true;
  }
  return false;
}

function updateInteractionCue(milliseconds) {
  const rect = canvas.getBoundingClientRect();
  if (!hoverPointer || press || document.querySelector('#viola-gallery').open) {
    interactionCue.hidden = true;
  } else if (milliseconds - lastHoverCheck >= 60) {
    interactionCue.hidden = !isNearGirl(hoverPointer, rect);
    lastHoverCheck = milliseconds;
  }
  canvas.style.cursor = interactionCue.hidden ? '' : 'pointer';
  if (interactionCue.hidden) return;
  girlBounds.setFromObject(girl).getCenter(girlCenter);
  cueCenter.copy(girlCenter).project(camera);
  cueTop.copy(girlCenter).setY(girlBounds.max.y).project(camera);
  cueBottom.copy(girlCenter).setY(girlBounds.min.y).project(camera);
  const height = Math.max(40, Math.abs(cueTop.y - cueBottom.y) * rect.height / 2 + 24);
  interactionCue.style.left = `${rect.left + (cueCenter.x + 1) * rect.width / 2}px`;
  interactionCue.style.top = `${rect.top + (1 - cueCenter.y) * rect.height / 2}px`;
  interactionCue.style.width = `${Math.max(36, height * .64)}px`;
  interactionCue.style.height = `${height}px`;
}

let press;
canvas.addEventListener('pointerleave', () => { hoverPointer = undefined; });
canvas.addEventListener('pointerdown', event => {
  press = event.isPrimary && event.button === 0
    ? { id: event.pointerId, x: event.clientX, y: event.clientY }
    : undefined;
});
canvas.addEventListener('pointermove', event => {
  hoverPointer = event.pointerType === 'mouse' && event.buttons === 0 ? event : undefined;
  if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 7) {
    press = undefined;
  }
});
canvas.addEventListener('pointercancel', () => { press = undefined; });
canvas.addEventListener('pointerup', event => {
  if (press?.id !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - press.x, event.clientY - press.y);
  press = undefined;
  if (distance > 7) return;
  const rect = canvas.getBoundingClientRect();
  pointer.set((event.clientX - rect.left) / rect.width * 2 - 1,
    1 - (event.clientY - rect.top) / rect.height * 2);
  picker.setFromCamera(pointer, camera);
  const hit = picker.intersectObject(girl, true).find(item => item.object.visible);
  if ((hit && isGirlVisibleAt(hit.distance)) || isNearGirl(event, rect)) {
    document.querySelector('#open-viola-gallery').click();
  }
});

const loader = new GLTFLoader();
const modelSets = [
  ['snowy-mountain-peak.glb', [
    { position: [-39, 3.2, -89], width: 67, rotation: .28, verticalScale: .69 },
    { position: [4, 3.1, -97], width: 61, rotation: -1.13, verticalScale: .65 },
    { position: [-79, 2.9, -91], width: 59, rotation: 1.20, verticalScale: .71 },
    { position: [44, 3, -101], width: 63, rotation: .57, verticalScale: .68 },
    { position: [-108, 3.2, -112], width: 61, rotation: -.72, verticalScale: .70 },
    { position: [-61, 4.5, -127], width: 75, rotation: 2.27, verticalScale: .77 },
    { position: [-16, 4.4, -135], width: 78, rotation: .88, verticalScale: .81 },
    { position: [28, 4.5, -139], width: 72, rotation: -2.12, verticalScale: .78 },
    { position: [77, 4.1, -132], width: 69, rotation: 1.67, verticalScale: .73 },
  ], false],
];

async function placeModels([file, placements, shadows = true]) {
  const { scene: model } = await loader.loadAsync(new URL('./assets/' + file, import.meta.url).href);
  const bounds = new THREE.Box3().setFromObject(model);
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds.getSize(new THREE.Vector3());

  model.traverse(object => {
    if (!object.isMesh) return;
    object.castShadow = shadows;
    object.receiveShadow = shadows;
  });
  model.position.sub(new THREE.Vector3(center.x, bounds.min.y, center.z));

  for (const { position, width, rotation, verticalScale = 1 } of placements) {
    const anchor = new THREE.Group();
    const scale = width / size.x;
    anchor.position.set(...position);
    anchor.rotation.y = rotation;
    anchor.scale.set(scale, scale * verticalScale, scale);
    anchor.add(model.clone());
    scene.add(anchor);
  }
}

hint.textContent = '正在加载雪山…';
Promise.allSettled(modelSets.map(placeModels)).then(results => {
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
