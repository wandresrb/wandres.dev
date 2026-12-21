import * as THREE from 'three';

const ojo = new THREE.Vector3(4, 3, 5);
const objetivo = new THREE.Vector3(0, 0, 0);
const arribaAproximado = new THREE.Vector3(0, 1, 0);

// Eje Z: del objetivo hacia el ojo, porque la camara mira hacia su Z negativo.
const ejeZ = new THREE.Vector3().subVectors(ojo, objetivo).normalize();
// Eje X: perpendicular al plano que forman arriba y Z.
const ejeX = new THREE.Vector3().crossVectors(arribaAproximado, ejeZ).normalize();
// Eje Y: perpendicular a los dos anteriores, y ya ortogonal por construccion.
const ejeY = new THREE.Vector3().crossVectors(ejeZ, ejeX);

console.log('ortogonalidad X con Y:', ejeX.dot(ejeY).toFixed(6));   // 0.000000
console.log('ortogonalidad X con Z:', ejeX.dot(ejeZ).toFixed(6));   // 0.000000

// La misma base que construye Three.js internamente.
const matriz = new THREE.Matrix4().lookAt(ojo, objetivo, arribaAproximado);
const [x, y, z] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
matriz.extractBasis(x, y, z);
console.log('coincide el eje X:', x.distanceTo(ejeX) < 1e-6);
console.log('coincide el eje Z:', z.distanceTo(ejeZ) < 1e-6);
