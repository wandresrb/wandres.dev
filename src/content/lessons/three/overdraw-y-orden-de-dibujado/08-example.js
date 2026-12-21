import * as THREE from 'three';

// Un halo que siempre debe verse por encima del resto de transparentes
const halo = new THREE.Mesh(
  new THREE.PlaneGeometry(2, 2),
  new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  }),
);
halo.renderOrder = 10;

// Un fondo que debe dibujarse el primero de todos los opacos
const fondo = new THREE.Mesh(
  new THREE.SphereGeometry(500, 32, 16),
  new THREE.MeshBasicMaterial({ side: THREE.BackSide }),
);
fondo.renderOrder = -1;
