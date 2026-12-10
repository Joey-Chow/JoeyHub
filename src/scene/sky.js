import * as THREE from 'three';

export function createSky(scene) {
  const horizon = new THREE.Color('#c3e3f5');
  const nightColor = new THREE.Color('#203748');
  const material = new THREE.ShaderMaterial({
    uniforms: {
      horizon: { value: horizon },
      blue: { value: new THREE.Color('#438cd9') },
      cloudLight: { value: new THREE.Color('#fffdf7') },
      cloudShade: { value: new THREE.Color('#ccdce8') },
    },
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    vertexShader: `
      varying vec3 skyDirection;
      void main() {
        skyDirection = position;
        vec4 clip = projectionMatrix * viewMatrix * vec4(cameraPosition + position, 1.0);
        gl_Position = clip.xyww;
      }
    `,
    fragmentShader: `
      uniform vec3 horizon;
      uniform vec3 blue;
      uniform vec3 cloudLight;
      uniform vec3 cloudShade;
      varying vec3 skyDirection;

      float hash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * .1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }

      float noise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
                   mix(hash(cell + vec2(0.0, 1.0)), hash(cell + 1.0), f.x), f.y);
      }

      float cloudField(vec2 p) {
        float low = noise(p);
        float middle = noise(p * 2.03 + vec2(7.1, 3.7));
        float fine = noise(p * 4.07 + vec2(2.6, 9.2));
        float edges = noise(p * 8.11 + vec2(5.2, 1.3));
        return low * .57 + middle * .24 + fine * .13 + edges * .06;
      }

      void main() {
        vec3 direction = normalize(skyDirection);
        float elevation = max(direction.y, 0.0);
        vec3 color = mix(horizon, blue, smoothstep(0.0, .52, elevation));
        vec2 cloudPoint = direction.xz * (2.5 / (elevation + .23)) + vec2(4.7, -1.1);
        float density = cloudField(cloudPoint);
        float clouds = smoothstep(.54, .70, density) * smoothstep(.045, .13, elevation);
        vec3 white = mix(cloudShade, cloudLight, smoothstep(.53, .73, density));
        gl_FragColor = vec4(mix(color, white, clouds), 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12), material);
  dome.name = 'Clear daytime sky';
  dome.frustumCulled = false;
  dome.renderOrder = -100;
  scene.add(dome);

  scene.fog = new THREE.FogExp2(horizon, .0031);

  function setNight(night) {
    dome.visible = !night;
    scene.background = night ? nightColor : horizon;
    scene.fog.color.copy(night ? nightColor : horizon);
    scene.fog.density = night ? .0065 : .0031;
  }

  setNight(false);
  return { setNight };
}
