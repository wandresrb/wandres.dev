import * as THREE from 'three';

const objeto = new THREE.Object3D();
objeto.position.set(5, 0, 0);
objeto.rotation.y = Math.PI / 4;
objeto.scale.set(2, 1, 1);
objeto.updateMatrix();

// La matriz local es exactamente T por R por S.
const T = new THREE.Matrix4().makeTranslation(5, 0, 0);
const R = new THREE.Matrix4().makeRotationY(Math.PI / 4);
const S = new THREE.Matrix4().makeScale(2, 1, 1);
const aMano = new THREE.Matrix4().multiply(T).multiply(R).multiply(S);

console.log('coinciden:', objeto.matrix.equals(aMano));   // true

// compose hace lo mismo en una llamada, y decompose deshace la operacion.
const compuesta = new THREE.Matrix4().compose(
  objeto.position, objeto.quaternion, objeto.scale
);
console.log('compose coincide:', compuesta.equals(objeto.matrix));  // true
