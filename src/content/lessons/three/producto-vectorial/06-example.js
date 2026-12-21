import * as THREE from 'three';

const _cruz = new THREE.Vector3();

/** Angulo entre dos vectores, estable tambien cuando son casi paralelos. */
export function anguloEstable(a, b) {
  _cruz.crossVectors(a, b);
  return Math.atan2(_cruz.length(), a.dot(b));
}

const a = new THREE.Vector3(1, 0, 0);
const b = new THREE.Vector3(1, 0.0001, 0);
console.log('estable:', anguloEstable(a, b));    // ~0.0001 rad, correcto
console.log('con angleTo:', a.angleTo(b));       // el mismo orden, con menos digitos fiables
