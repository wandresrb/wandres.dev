import * as THREE from 'three';

const padre = new THREE.Object3D();
padre.scale.set(3, 1, 1);          // escala no uniforme

const hijo = new THREE.Object3D();
hijo.rotation.y = Math.PI / 4;     // rotado respecto al padre
padre.add(hijo);
padre.updateMatrixWorld(true);

// Intentar descomponer la matriz de mundo del hijo.
const posicion = new THREE.Vector3();
const rotacion = new THREE.Quaternion();
const escala = new THREE.Vector3();
hijo.matrixWorld.decompose(posicion, rotacion, escala);

const reconstruida = new THREE.Matrix4().compose(posicion, rotacion, escala);
console.log('reconstruye la original:', reconstruida.equals(hijo.matrixWorld));  // false

// El diagnostico: las columnas de la parte 3x3 ya no son perpendiculares.
const m3 = new THREE.Matrix3().setFromMatrix4(hijo.matrixWorld);
const e = m3.elements;
const colX = new THREE.Vector3(e[0], e[1], e[2]).normalize();
const colZ = new THREE.Vector3(e[6], e[7], e[8]).normalize();
console.log('coseno entre columnas X y Z:', colX.dot(colZ).toFixed(4));  // no es 0
