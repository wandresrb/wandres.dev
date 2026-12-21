import * as THREE from 'three';

const giroY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2);
const giroX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);

// Primero X y despues Y: el de la derecha actua antes.
const compuesta = new THREE.Quaternion().multiplyQuaternions(giroY, giroX);
console.log('resultado:', new THREE.Vector3(0, 0, 1).applyQuaternion(compuesta)
  .toArray().map((n) => +n.toFixed(4)));

// El orden contrario da otra cosa: la composicion no es conmutativa.
const alReves = new THREE.Quaternion().multiplyQuaternions(giroX, giroY);
console.log('angulo entre ambas composiciones:',
  THREE.MathUtils.radToDeg(compuesta.angleTo(alReves)).toFixed(2));

// Deriva numerica al acumular muchas rotaciones pequenas.
const acumulado = new THREE.Quaternion();
const paso = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0.577, 0.577, 0.577), 0.001);
for (let i = 0; i < 200000; i++) acumulado.multiply(paso);
console.log('longitud tras 200000 productos:', acumulado.length().toFixed(12));
acumulado.normalize();
console.log('tras normalizar:', acumulado.length().toFixed(12));
