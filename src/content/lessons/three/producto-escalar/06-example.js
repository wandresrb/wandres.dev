import * as THREE from 'three';

const velocidad = new THREE.Vector3(2, -1, 0.5);
const normalPared = new THREE.Vector3(1, 0, 0);   // ya unitaria

// Deslizar: quitar la componente que empuja contra la pared.
const deslizamiento = velocidad.clone().projectOnPlane(normalPared);
console.log('velocidad al deslizar:', deslizamiento);   // (0, -1, 0.5)

// Rebotar: invertir esa misma componente en lugar de eliminarla.
const rebote = velocidad.clone().reflect(normalPared);
console.log('velocidad al rebotar:', rebote);           // (-2, -1, 0.5)

// Movimiento horizontal relativo a la camara.
const camara = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camara.position.set(0, 5, 8);
camara.lookAt(0, 0, 0);

const adelante = new THREE.Vector3();
camara.getWorldDirection(adelante);
adelante.projectOnPlane(new THREE.Vector3(0, 1, 0)).normalize();
console.log('avanzar sin volar:', adelante);
