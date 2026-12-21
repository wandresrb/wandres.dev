import * as THREE from 'three';

const eje = new THREE.Vector3(0, 1, 0);
const angulo = THREE.MathUtils.degToRad(90);

const q = new THREE.Quaternion().setFromAxisAngle(eje, angulo);
console.log('componentes:', [q.x, q.y, q.z, q.w].map((n) => +n.toFixed(4)));
// (0, 0.7071, 0, 0.7071): seno y coseno de 45 grados, no de 90

console.log('seno de la mitad:', Math.sin(angulo / 2).toFixed(4));   // 0.7071
console.log('coseno de la mitad:', Math.cos(angulo / 2).toFixed(4)); // 0.7071

// Recuperar el angulo desde el cuaternion.
const anguloRecuperado = 2 * Math.acos(Math.min(1, Math.abs(q.w)));
console.log('angulo recuperado:', THREE.MathUtils.radToDeg(anguloRecuperado).toFixed(2));

// Aplicarlo a un vector: el eje X pasa a ser el eje Z negativo.
const v = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
console.log('vector rotado:', v.toArray().map((n) => +n.toFixed(4)));  // (0, 0, -1)
