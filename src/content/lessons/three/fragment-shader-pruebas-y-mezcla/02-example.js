import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);

const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 0, 5);

scene.add(new THREE.AmbientLight(0xffffff, 1.2));
const luz = new THREE.DirectionalLight(0xffffff, 2.5);
luz.position.set(2, 3, 4);
scene.add(luz);

// Tres planos transparentes que se solapan, dibujados a proposito en el
// orden equivocado dentro del array de hijos.
const colores = [0xf38ba8, 0xa6e3a1, 0x89b4fa];
const planos = colores.map((color, i) => {
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.5,
    // Sin esto, el primero en dibujarse escribe profundidad y tapa a los demas.
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const plano = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), material);
  plano.position.set(i * 0.5 - 0.5, 0, i * 0.6 - 0.6);
  scene.add(plano);
  return plano;
});

// Con depthWrite desactivado, el orden lo decide la distancia a la camara,
// que Three.js recalcula cada fotograma. renderOrder lo forzaria a mano:
// planos[0].renderOrder = 2;

const opaco = new THREE.Mesh(
  new THREE.BoxGeometry(0.8, 0.8, 0.8),
  new THREE.MeshStandardMaterial({ color: 0xf9e2af })
);
opaco.position.z = -1.5;
scene.add(opaco);

renderer.setAnimationLoop((tiempo) => {
  const t = tiempo / 1000;
  camera.position.x = Math.sin(t * 0.4) * 5;
  camera.position.z = Math.cos(t * 0.4) * 5;
  camera.lookAt(0, 0, 0);
  renderer.render(scene, camera);
});
