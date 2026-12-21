import * as THREE from 'three';

const frustum = new THREE.Frustum();
const matriz = new THREE.Matrix4();

function actualizarFrustum( camera ) {
  camera.updateMatrixWorld();
  matriz.multiplyMatrices( camera.projectionMatrix, camera.matrixWorldInverse );
  frustum.setFromProjectionMatrix( matriz, camera.coordinateSystem, camera.reversedDepth );
  return frustum;
}

// Uso: comprobar si un punto o una esfera del mundo entran en la vista.
const punto = new THREE.Vector3( 0, 0, - 30 );
const esfera = new THREE.Sphere( new THREE.Vector3( 10, 0, - 20 ), 2 );

actualizarFrustum( camera );
console.log( frustum.containsPoint( punto ) );   // true o false
console.log( frustum.intersectsSphere( esfera ) );
