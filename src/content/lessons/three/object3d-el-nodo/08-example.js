import * as THREE from 'three';

const original = new THREE.Mesh(
  new THREE.SphereGeometry(1, 32, 16),
  new THREE.MeshStandardMaterial({ color: 0xa6e3a1 })
);

const copia = original.clone();
copia.position.x = 3;

console.log('misma geometria:', copia.geometry === original.geometry);   // true
console.log('mismo material:', copia.material === original.material);     // true

// Y por tanto, cambiar el color de uno cambia el de los dos.
copia.material.color.set(0xf38ba8);
console.log('color del original:', original.material.color.getHexString());  // f38ba8

// Si de verdad quieres materiales independientes, hay que clonarlos aparte.
const independiente = original.clone();
independiente.material = original.material.clone();
independiente.material.color.set(0xcba6f7);
console.log('ahora si difieren:', original.material.color.getHexString());
