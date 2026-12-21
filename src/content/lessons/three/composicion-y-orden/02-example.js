import * as THREE from 'three';

const T = new THREE.Matrix4().makeTranslation(10, 0, 0);
const R = new THREE.Matrix4().makeRotationY(Math.PI / 2);
const punto = new THREE.Vector3(0, 0, 1);

// Primero rotar, despues trasladar: la traslacion va en el eje del mundo.
const rotarLuegoTrasladar = new THREE.Matrix4().multiplyMatrices(T, R);
console.log('T por R:', punto.clone().applyMatrix4(rotarLuegoTrasladar).toArray());
// (11, 0, 0)

// Primero trasladar, despues rotar: la rotacion arrastra tambien la traslacion.
const trasladarLuegoRotar = new THREE.Matrix4().multiplyMatrices(R, T);
console.log('R por T:', punto.clone().applyMatrix4(trasladarLuegoRotar).toArray());
// (1, 0, -10)
