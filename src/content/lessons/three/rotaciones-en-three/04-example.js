import * as THREE from 'three';

const local = new THREE.Object3D();
const mundo = new THREE.Object3D();

// Ambos parten inclinados 90 grados sobre X.
local.rotation.x = Math.PI / 2;
mundo.rotation.x = Math.PI / 2;

const ejeY = new THREE.Vector3(0, 1, 0);
local.rotateOnAxis(ejeY, Math.PI / 2);        // el eje Y del propio objeto
mundo.rotateOnWorldAxis(ejeY, Math.PI / 2);   // el eje Y del mundo

const sonda = new THREE.Vector3(0, 0, 1);
console.log('local:', sonda.clone().applyQuaternion(local.quaternion)
  .toArray().map((n) => +n.toFixed(3)));
console.log('mundo:', sonda.clone().applyQuaternion(mundo.quaternion)
  .toArray().map((n) => +n.toFixed(3)));
