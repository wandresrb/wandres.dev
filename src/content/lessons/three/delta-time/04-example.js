import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);

const camera = new THREE.PerspectiveCamera(
  50, window.innerWidth / window.innerHeight, 0.1, 100
);
camera.position.set(0, 1.2, 4);
camera.lookAt(0, 0, 0);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));
const luz = new THREE.DirectionalLight(0xffffff, 3);
luz.position.set(3, 4, 2);
scene.add(luz);

const cubo = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 1.2, 1.2),
  new THREE.MeshStandardMaterial({ color: 0xf9e2af, roughness: 0.35 })
);
scene.add(cubo);

// El reloj, conectado al documento para no acumular tiempo con la pestana oculta.
const reloj = new THREE.Timer();
reloj.connect(document);

const VELOCIDAD_Y = THREE.MathUtils.degToRad(45);
const VELOCIDAD_X = THREE.MathUtils.degToRad(20);

renderer.setAnimationLoop((tiempo) => {
  reloj.update(tiempo);
  const dt = Math.min(reloj.getDelta(), 0.1);   // recorte de seguridad
  const total = reloj.getElapsed();

  cubo.rotation.y += VELOCIDAD_Y * dt;
  cubo.rotation.x += VELOCIDAD_X * dt;
  cubo.position.y = Math.sin(total * 1.5) * 0.35;

  renderer.render(scene, camera);
});
