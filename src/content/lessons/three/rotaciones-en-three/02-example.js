import * as THREE from 'three';

const objeto = new THREE.Object3D();

// 1. Angulo directo: una sola perilla, sin ambiguedad.
objeto.rotation.y = THREE.MathUtils.degToRad(30);

// 2. Eje y angulo: sustituye la orientacion completa.
objeto.setRotationFromAxisAngle(new THREE.Vector3(1, 1, 0).normalize(), Math.PI / 3);

// 3. Acumulativa: se anade a lo que ya hubiera.
objeto.rotateOnAxis(new THREE.Vector3(0, 1, 0), 0.1);

// 4. Calculada: la orientacion minima que lleva una direccion a otra.
const desde = new THREE.Vector3(0, 0, 1);
const hasta = new THREE.Vector3(1, 1, 0).normalize();
objeto.quaternion.setFromUnitVectors(desde, hasta);

const comprobacion = desde.clone().applyQuaternion(objeto.quaternion);
console.log('coincide con el destino:', comprobacion.distanceTo(hasta) < 1e-6);
