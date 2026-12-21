import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.z = 9;

const COUNT = 50000;
const positions = new Float32Array(COUNT * 3);
const colors = new Float32Array(COUNT * 3);
const c = new THREE.Color();

for (let i = 0; i < COUNT; i++) {
  // Distribucion uniforme sobre una capa esferica.
  const radio = 3 + Math.random() * 1.5;
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos(2 * Math.random() - 1);

  positions[i * 3 + 0] = radio * Math.sin(phi) * Math.cos(theta);
  positions[i * 3 + 1] = radio * Math.sin(phi) * Math.sin(theta);
  positions[i * 3 + 2] = radio * Math.cos(phi);

  c.setHSL(i / COUNT, 0.7, 0.6, THREE.SRGBColorSpace);
  colors[i * 3 + 0] = c.r;
  colors[i * 3 + 1] = c.g;
  colors[i * 3 + 2] = c.b;
}

const geometry = new THREE.BufferGeometry();
geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({
  size: 0.04,
  sizeAttenuation: true,
  vertexColors: true
});

const nube = new THREE.Points(geometry, material);
scene.add(nube);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop(() => {
  nube.rotation.y += 0.002;
  renderer.render(scene, camera);
});
