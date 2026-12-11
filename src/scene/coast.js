import * as THREE from 'three';
import { finish, mesh } from '../models/primitives.js';

const sideEdge = 164;
const inlandEdge = -233;
const seaEdge = 146;
const columnStep = 2;
const coastColumns = 1 + 2 * sideEdge / columnStep;
const columnX = column => -sideEdge + column * columnStep;

function stripIndices(columns, rows) {
  const indices = [];
  for (let row = 1; row < rows; row++) {
    for (let column = 1; column < columns; column++) {
      const topLeft = (row - 1) * columns + column - 1;
      const bottomLeft = topLeft + columns;
      indices.push(topLeft, bottomLeft, topLeft + 1, topLeft + 1, bottomLeft, bottomLeft + 1);
    }
  }
  return indices;
}

export function createCoast(scene, siteHeight) {
  // Shared by the beach mesh, the sea edge, and the wave shader.
  const waterline = x => 16 + 3.6 * Math.sin(x * .055) + 1.5 * Math.sin(x * .13);
  const horizonColor = { value: scene.fog?.color ?? new THREE.Color('#c3e3f5') };
  const water = new THREE.ShaderMaterial({
    uniforms: { time: {value: 0}, tint: {value: new THREE.Color('#245f68')}, horizonColor },
    vertexShader: `varying vec3 world;
    void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 world; uniform float time; uniform vec3 tint; uniform vec3 horizonColor;
    void main(){
    float shore = 16.0 + 3.6 * sin(world.x * .055) + 1.5 * sin(world.x * .13);
    float depth = world.z - shore;
    float shallows = exp(-max(depth, 0.) * .25);
    float foam = exp(-abs(depth - .78 - sin(time * 1.1 + world.x * .14) * .55) * 3.8);
    float waves=sin(world.z*4.7+sin(world.x*.68+time)*1.8+time)+sin(world.z*10.2-world.x*.71-time)*.26;
    float glint=smoothstep(.63,1.19,waves)*.13;
    vec3 sea = tint * (1. + shallows * .42) + vec3(glint * .38 + foam * .23);
    float horizon = max(smoothstep(88.0, ${seaEdge.toFixed(1)}, world.z),
                        smoothstep(112.0, ${sideEdge.toFixed(1)}, abs(world.x)));
    gl_FragColor=vec4(mix(sea, horizonColor, horizon),1.);
    #include <colorspace_fragment>
    }`,
  });
  // The water begins at the beach rather than running beneath the entire site.
  const seaPositions = [];
  for (const depth of [waterline, () => seaEdge]) {
    for (let column = 0; column < coastColumns; column++) {
      const x = columnX(column);
      seaPositions.push(x, -.22, depth(x));
    }
  }
  const seaGeometry = new THREE.BufferGeometry();
  seaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(seaPositions, 3));
  seaGeometry.setIndex(stripIndices(coastColumns, 2));
  const ocean = mesh(scene, seaGeometry, water, 0, 0, 0);
  ocean.name = 'Seaward water';
  ocean.castShadow = false;

  const headland = x => Math.exp(-Math.pow((x + 1) / 19, 4));
  function inlandHeight(x, z) {
    const foothills = THREE.MathUtils.smoothstep(-z, 10, 60);
    const sideHills = THREE.MathUtils.smoothstep(Math.abs(x), 63, 154)
      * (7 + 7 * foothills) * (1 + .23 * Math.cos(z * .06 + x * .047));
    const backHills = THREE.MathUtils.smoothstep(-z, 98, -inlandEdge)
      * (12 + 4 * Math.sin(x * .05));
    const upland = 1.75 + 1.06 * headland(x) + sideHills + backHills +
      foothills * (4.2 + 1.5 * Math.sin(x * .13 + z * .09) + Math.cos(z * .22));
    // Let the distant coastal plain reach the beach before it rises into hills.
    const outsideHeadland = THREE.MathUtils.smoothstep(Math.abs(x + 1), 25, 63);
    const nearShore = 1 - THREE.MathUtils.smoothstep(-z, 4, 42);
    return THREE.MathUtils.lerp(upland, 1.02, outsideHeadland * nearShore);
  }

  const coastRows = [
    [inlandEdge, inlandHeight, '#365747'],
    [-202, inlandHeight, '#365747'],
    [-176, inlandHeight, '#365747'],
    [-150, inlandHeight, '#365747'],
    [-119, inlandHeight, '#365747'],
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
  for (const [depth, elevation, shade] of coastRows) {
    const color = new THREE.Color(shade);
    for (let column = 0; column < coastColumns; column++) {
      const x = columnX(column);
      const z = typeof depth === 'function' ? depth(x) : depth;
      coastPositions.push(x, elevation(x, z), z);
      const variation = 1 + .04 * Math.sin(x * 1.7 + z * .8);
      coastColors.push(color.r * variation, color.g * variation, color.b * variation);
    }
  }
  const coastline = new THREE.BufferGeometry();
  coastline.setAttribute('position', new THREE.Float32BufferAttribute(coastPositions, 3));
  coastline.setAttribute('color', new THREE.Float32BufferAttribute(coastColors, 3));
  coastline.setIndex(stripIndices(coastColumns, coastRows.length));
  coastline.computeVertexNormals();
  const ground = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  ground.onBeforeCompile = shader => {
    shader.uniforms.horizonColor = horizonColor;
    shader.vertexShader = 'varying vec2 terrainPosition;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nterrainPosition = position.xz;'
    );
    shader.fragmentShader = 'varying vec2 terrainPosition;\nuniform vec3 horizonColor;\n'
      + shader.fragmentShader.replace('#include <opaque_fragment>', `
        float edge = max(smoothstep(124.0, ${sideEdge.toFixed(1)}, abs(terrainPosition.x)),
                         smoothstep(183.0, ${(-inlandEdge).toFixed(1)}, -terrainPosition.y));
        outgoingLight = mix(outgoingLight, horizonColor, edge);
        #include <opaque_fragment>
      `);
  };
  const terrain = mesh(scene, coastline, ground, 0, 0, 0);
  terrain.name = 'Continuous coastal land';
  terrain.castShadow = false;
  const groundRay = new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0));
  function groundAt(x, z) {
    groundRay.ray.origin.set(x, 50, z);
    return groundRay.intersectObject(terrain, false)[0].point.y - siteHeight;
  }

  // Instance the trunks and needles so the forest adds only four draw calls.
  const trees = [];
  let row = 0;
  for (let depth = 17.4; depth < -inlandEdge - 3; depth += 3.65 + depth * .022) {
    const spacing = 3.95 + depth * .016;
    const columns = Math.floor((sideEdge - 3) / spacing);
    for (let column = -columns; column <= columns; column++) {
      const x = column * spacing + Math.sin(column * 13.1 + row * 7.3) * spacing * .33;
      const z = -depth + Math.cos(column * 8.7 + row * 3.9) * (row === 0 ? .58 : 1.5);
      const size = .87 + .72 * (.5 + .5 * Math.sin(column * 9.1 + row * 16.7));
      trees.push([x, groundAt(x, z) + siteHeight, z, size]);
    }
    row++;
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
    forest.name = 'Inland forest';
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
