import * as THREE from 'three';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);

const camera = new THREE.PerspectiveCamera(
  55, window.innerWidth / window.innerHeight, 0.1, 200
);
camera.position.set(0, 9, 14);
camera.lookAt(0, 0, 0);
scene.add(camera);

scene.add(new THREE.AmbientLight(0xffffff, 0.25));
const luzSolar = new THREE.PointLight(0xffffff, 200, 0, 2);
scene.add(luzSolar);

function cuerpo(radio, color) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radio, 32, 16),
    new THREE.MeshStandardMaterial({ color, roughness: 0.8 })
  );
}

// Estrella en el origen.
const estrella = cuerpo(1.4, 0xf9e2af);
estrella.material.emissive = new THREE.Color(0xf9e2af);
estrella.material.emissiveIntensity = 0.6;
scene.add(estrella);

// Nivel 1: el contenedor que define la orbita del planeta.
const orbitaPlaneta = new THREE.Group();
scene.add(orbitaPlaneta);

const planeta = cuerpo(0.7, 0x89b4fa);
planeta.position.x = 6;                 // radio de la orbita
orbitaPlaneta.add(planeta);

// Nivel 2: la orbita de la luna cuelga del planeta y viaja con el.
const orbitaLuna = new THREE.Group();
planeta.add(orbitaLuna);

const luna = cuerpo(0.22, 0xcdd6f4);
luna.position.x = 1.5;
orbitaLuna.add(luna);

const reloj = new THREE.Timer();
reloj.connect(document);

renderer.setAnimationLoop((tiempo) => {
  reloj.update(tiempo);
  const dt = Math.min(reloj.getDelta(), 0.1);

  estrella.rotation.y += 0.2 * dt;      // rotacion propia de la estrella
  orbitaPlaneta.rotation.y += 0.35 * dt; // traslacion del planeta
  planeta.rotation.y += 1.2 * dt;        // rotacion propia del planeta
  orbitaLuna.rotation.y += 2.0 * dt;     // traslacion de la luna

  renderer.render(scene, camera);
});
