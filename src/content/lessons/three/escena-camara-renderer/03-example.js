import * as THREE from 'three';

// 1. La escena: el contenedor y las propiedades globales del entorno.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x11111b);

// 2. La camara: desde donde se mira y con que apertura.
const camera = new THREE.PerspectiveCamera(
  50,                                       // campo de vision vertical en grados
  window.innerWidth / window.innerHeight,   // relacion de aspecto
  0.1,                                      // plano cercano
  100                                       // plano lejano
);
camera.position.set(2.5, 2, 3.5);
camera.lookAt(0, 0, 0);

// 3. El renderer: quien traduce escena y camara a ordenes de dibujo.
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// Contenido: una malla necesita geometria y material.
const malla = new THREE.Mesh(
  new THREE.IcosahedronGeometry(1, 0),
  new THREE.MeshStandardMaterial({ color: 0x89b4fa, roughness: 0.4, flatShading: true })
);
scene.add(malla);

// MeshStandardMaterial responde a la luz: sin luces, negro.
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const direccional = new THREE.DirectionalLight(0xffffff, 3);
direccional.position.set(3, 4, 2);
scene.add(direccional);

// Referencias visuales que conviene tener durante el desarrollo.
scene.add(new THREE.GridHelper(10, 10, 0x45475a, 0x313244));
scene.add(new THREE.AxesHelper(2));

renderer.render(scene, camera);
