import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.z = 4;

const malla = new THREE.Mesh(
  new THREE.TorusKnotGeometry(0.7, 0.25, 128, 24),
  new THREE.MeshNormalMaterial()
);
scene.add(malla);

function fotograma(tiempo) {
  malla.rotation.x = tiempo / 2400;
  malla.rotation.y = tiempo / 1600;
  renderer.render(scene, camera);
}

renderer.setAnimationLoop(fotograma);

// Para detenerlo, por ejemplo al desmontar un componente.
// renderer.setAnimationLoop(null);
