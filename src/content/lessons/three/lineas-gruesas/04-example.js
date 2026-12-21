import * as THREE from 'three';
import { Line2 } from 'three/addons/lines/Line2.js';
import { LineGeometry } from 'three/addons/lines/LineGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 200
);
camera.position.set(0, 3, 12);
camera.lookAt(0, 0, 0);

// Una helice como polilinea.
const posiciones = [];
const colores = [];
const color = new THREE.Color();

for (let i = 0; i <= 600; i++) {
  const t = i / 600;
  const a = t * Math.PI * 8;
  posiciones.push(Math.cos(a) * 3, t * 6 - 3, Math.sin(a) * 3);
  color.setHSL(t, 0.65, 0.6, THREE.SRGBColorSpace);
  colores.push(color.r, color.g, color.b);
}

const geometry = new LineGeometry();
geometry.setPositions(posiciones);
geometry.setColors(colores);

const material = new LineMaterial({
  linewidth: 6,          // pixeles, salvo que worldUnits sea true
  worldUnits: false,
  vertexColors: true,
  dashed: false,
  alphaToCoverage: true  // suaviza el borde con el MSAA del contexto
});

const linea = new Line2(geometry, material);
scene.add(linea);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

renderer.setAnimationLoop(() => renderer.render(scene, camera));
