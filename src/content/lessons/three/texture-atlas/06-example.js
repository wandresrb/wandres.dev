const geometria = new THREE.PlaneGeometry(1, 1);
const CUENTA = 500;

const capas = new Float32Array(CUENTA);
for (let i = 0; i < CUENTA; i++) capas[i] = i % CAPAS;
geometria.setAttribute('aCapa', new THREE.InstancedBufferAttribute(capas, 1));

const material = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: { uArray: { value: arrayTex } },
  vertexShader: /* glsl */ `
    in float aCapa;
    out float vCapa;
    out vec2 vUv;
    void main() {
      vCapa = aCapa;
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp sampler2DArray;
    uniform sampler2DArray uArray;
    in float vCapa;
    in vec2 vUv;
    out vec4 fragColor;
    void main() {
      fragColor = texture(uArray, vec3(vUv, vCapa));
    }
  `,
});

const malla = new THREE.InstancedMesh(geometria, material, CUENTA);
