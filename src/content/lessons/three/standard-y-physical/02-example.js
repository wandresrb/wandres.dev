import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);

// Entorno procedural: una habitacion con focos. Sin fichero externo.
const pmrem = new THREE.PMREMGenerator(renderer);
const habitacion = new RoomEnvironment();
scene.environment = pmrem.fromScene(habitacion, 0.04).texture;
habitacion.dispose();

const camera = new THREE.PerspectiveCamera(
  45, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 6);

const geometria = new THREE.SphereGeometry(0.7, 64, 32);

// Una rejilla: metalness en filas, roughness en columnas.
for (let fila = 0; fila < 2; fila++) {
  for (let col = 0; col < 5; col++) {
    const material = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: fila,
      roughness: col / 4
    });
    const esfera = new THREE.Mesh(geometria, material);
    esfera.position.set((col - 2) * 1.6, fila === 0 ? 0.9 : -0.9, 0);
    scene.add(esfera);
  }
}

renderer.setAnimationLoop(() => renderer.render(scene, camera));
