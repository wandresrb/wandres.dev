import * as THREE from 'three';

const uno = new THREE.Euler(0, Math.PI, 0, 'XYZ');
const dos = new THREE.Euler(Math.PI, 0, Math.PI, 'XYZ');

const q1 = new THREE.Quaternion().setFromEuler(uno);
const q2 = new THREE.Quaternion().setFromEuler(dos);

console.log('misma orientacion:', q1.angleTo(q2) < 1e-9);          // true
console.log('ternas identicas:', uno.equals(dos));                  // false

// Y al leer de vuelta desde la orientacion, sale una tercera terna canonica.
const canonica = new THREE.Euler().setFromQuaternion(q2, 'XYZ');
console.log('lo que devuelve three:', [canonica.x, canonica.y, canonica.z]
  .map((r) => +THREE.MathUtils.radToDeg(r).toFixed(2)));            // (0, 180, 0)
