import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 3, 6);
camera.lookAt(0, 0, 0);

// Una rejilla de 128 por 128 puntos, sin ninguna posicion en memoria.
// Solo reservamos el numero de vertices que queremos dibujar.
const LADO = 128;
const total = LADO * LADO;
const geometria = new THREE.BufferGeometry();
geometria.setAttribute(
  'position',
  new THREE.BufferAttribute(new Float32Array(total * 3), 3)
);

const material = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: { uTiempo: { value: 0 }, uLado: { value: LADO } },
  vertexShader: `
    uniform float uTiempo;
    uniform float uLado;
    out float vAltura;

    void main() {
      // La posicion se calcula a partir del identificador de vertice.
      float fila = floor(float(gl_VertexID) / uLado);
      float col  = mod(float(gl_VertexID), uLado);

      vec2 rejilla = (vec2(col, fila) / (uLado - 1.0) - 0.5) * 8.0;
      float altura = sin(rejilla.x * 1.5 + uTiempo) * cos(rejilla.y * 1.5 + uTiempo) * 0.6;

      vAltura = altura;
      vec4 mundo = modelViewMatrix * vec4(rejilla.x, altura, rejilla.y, 1.0);
      gl_Position = projectionMatrix * mundo;
      gl_PointSize = 3.0;
    }
  `,
  fragmentShader: `
    in float vAltura;
    out vec4 salida;

    void main() {
      vec3 color = mix(vec3(0.24, 0.33, 0.55), vec3(0.65, 0.89, 0.63), vAltura + 0.5);
      salida = vec4(color, 1.0);
    }
  `,
});

const puntos = new THREE.Points(geometria, material);
scene.add(puntos);

renderer.setAnimationLoop((tiempo) => {
  material.uniforms.uTiempo.value = tiempo / 1000;
  renderer.render(scene, camera);
});
