import * as THREE from 'three';

const traslacion = new THREE.Matrix4().makeTranslation(10, 0, 0);
const rotacion = new THREE.Matrix4().makeRotationY(Math.PI / 2);
const transformacion = new THREE.Matrix4().multiplyMatrices(traslacion, rotacion);

// Un punto: cuarta componente uno. Recibe rotacion y traslacion.
const punto = new THREE.Vector4(0, 0, 1, 1).applyMatrix4(transformacion);
console.log('punto transformado:', punto.toArray());       // (11, 0, 0, 1)

// Una direccion: cuarta componente cero. Solo recibe la rotacion.
const direccion = new THREE.Vector4(0, 0, 1, 0).applyMatrix4(transformacion);
console.log('direccion transformada:', direccion.toArray()); // (1, 0, 0, 0)

// La misma direccion tratada por error como punto.
const mal = new THREE.Vector4(0, 0, 1, 1).applyMatrix4(transformacion);
console.log('el error clasico:', mal.toArray());            // (11, 0, 0, 1)
