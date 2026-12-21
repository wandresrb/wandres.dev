import * as THREE from 'three';

const grados = THREE.MathUtils.degToRad;

// La misma terna con dos ordenes produce orientaciones distintas.
const a = new THREE.Euler(grados(30), grados(45), grados(60), 'XYZ');
const b = new THREE.Euler(grados(30), grados(45), grados(60), 'ZYX');

const qa = new THREE.Quaternion().setFromEuler(a);
const qb = new THREE.Quaternion().setFromEuler(b);
console.log('angulo entre ambas:', THREE.MathUtils.radToDeg(qa.angleTo(qb)).toFixed(2));

// reorder recalcula los angulos para conservar la orientacion.
const c = a.clone().reorder('ZYX');
const qc = new THREE.Quaternion().setFromEuler(c);
console.log('tras reorder, angulo:', qa.angleTo(qc).toFixed(9));   // 0
console.log('angulos nuevos:', [c.x, c.y, c.z].map((r) => +THREE.MathUtils.radToDeg(r).toFixed(2)));
