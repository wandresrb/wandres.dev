import * as THREE from 'three/webgpu';

const renderer = new THREE.WebGPURenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// La inicializacion es asincrona: aqui se elige y se prepara el backend.
await renderer.init();

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50,
  window.innerWidth / window.innerHeight,
  0.1,
  100
);
camera.position.set(0, 1, 4);

const malla = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.7, 0.25, 128, 32),
  new THREE.MeshStandardNodeMaterial({ color: 0x89b4fa, roughness: 0.3, metalness: 0.6 })
);
scene.add(malla);

const luz = new THREE.DirectionalLight(0xffffff, 3);
luz.position.set(2, 3, 4);
scene.add(luz, new THREE.AmbientLight(0xffffff, 0.4));

renderer.setAnimationLoop(() => {
  malla.rotation.y += 0.01;
  renderer.render(scene, camera);
});
