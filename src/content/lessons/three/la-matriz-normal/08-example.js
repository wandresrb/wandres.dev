import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);
const camera = new THREE.PerspectiveCamera(
  45, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 8);

const vertexMal = `
  varying vec3 vNormal;
  void main() {
    // INCORRECTO: la parte 3x3 de modelView no conserva la perpendicularidad.
    vNormal = normalize(mat3(modelViewMatrix) * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const vertexBien = `
  varying vec3 vNormal;
  void main() {
    // CORRECTO: traspuesta de la inversa, calculada por el renderer.
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = `
  varying vec3 vNormal;
  void main() {
    // Segundo normalize: la interpolacion acorta los vectores.
    vec3 n = normalize(vNormal);
    vec3 l = normalize(vec3(0.4, 0.9, 0.6));
    float difusa = max(dot(n, l), 0.0);
    gl_FragColor = vec4(vec3(0.05) + vec3(0.65, 0.85, 1.0) * difusa, 1.0);
  }
`;

const geometria = new THREE.SphereGeometry(1, 64, 32);

const malo = new THREE.Mesh(
  geometria,
  new THREE.ShaderMaterial({ vertexShader: vertexMal, fragmentShader: fragment })
);
malo.position.x = -1.8;
malo.scale.set(1, 3, 1);            // la escala no uniforme que revela el error

const bueno = new THREE.Mesh(
  geometria,
  new THREE.ShaderMaterial({ vertexShader: vertexBien, fragmentShader: fragment })
);
bueno.position.x = 1.8;
bueno.scale.set(1, 3, 1);

scene.add(malo, bueno);

renderer.setAnimationLoop((tiempo) => {
  const giro = tiempo / 3000;
  malo.rotation.y = giro;
  bueno.rotation.y = giro;
  renderer.render(scene, camera);
});
