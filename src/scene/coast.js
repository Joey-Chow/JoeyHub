import * as THREE from 'three';
import { finish, mesh } from '../models/primitives.js';

export function createCoast(scene, siteHeight) {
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
  const ocean = mesh(scene, new THREE.PlaneGeometry(400, 400), water, 0, -0.22, 0);
  ocean.rotation.x = -Math.PI / 2;
  ocean.castShadow = false;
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
  const terrain = mesh(scene, coastline, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), 0, 0, 0);
  terrain.castShadow = false;
  const groundRay = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  function groundAt(x, z) {
    groundRay.ray.origin.set(x, 20, z);
    return groundRay.intersectObject(terrain, false)[0].point.y - siteHeight;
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
    const forest = new THREE.InstancedMesh(geometry, finish(color), trees.length);
    trees.forEach(([x, y, z, size], index) => {
      treeTransform.position.set(x, y + height * size - .15, z);
      treeTransform.rotation.y = x + z;
      treeTransform.scale.setScalar(size);
      treeTransform.updateMatrix();
      forest.setMatrixAt(index, treeTransform.matrix);
    });
    scene.add(forest);
  }
  return { water, waterline, groundAt };
}
