import * as THREE from 'three';

const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.2);
const opuesto = new THREE.Quaternion(-q.x, -q.y, -q.z, -q.w);

const v1 = new THREE.Vector3(1, 0, 0).applyQuaternion(q);
const v2 = new THREE.Vector3(1, 0, 0).applyQuaternion(opuesto);
console.log('misma rotacion:', v1.distanceTo(v2) < 1e-9);        // true

console.log('componentes iguales:', q.equals(opuesto));           // false
console.log('angulo entre ambos:', q.angleTo(opuesto).toFixed(9)); // 0

// Y de aqui la regla: nunca compares cuaterniones componente a componente.
const casiIgual = q.clone().slerp(opuesto, 0.5);
console.log('interpolar hacia el opuesto no mueve nada:',
  casiIgual.angleTo(q).toFixed(9));
