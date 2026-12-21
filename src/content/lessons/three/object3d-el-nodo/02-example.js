import * as THREE from 'three';

const malla = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshStandardMaterial({ color: 0x89b4fa })
);

malla.name = 'caja-principal';
malla.userData.tipo = 'obstaculo';
malla.userData.vida = 100;

console.log('id:', malla.id, 'tipo:', malla.type);
console.log('es un Object3D:', malla.isObject3D);      // true
console.log('es una malla:', malla.isMesh);            // true
console.log('padre:', malla.parent);                    // null hasta que se anade
