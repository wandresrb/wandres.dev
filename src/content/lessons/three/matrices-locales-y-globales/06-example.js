import * as THREE from 'three';

const estatico = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshNormalMaterial()
);

estatico.position.set(3, 0, -2);
estatico.rotation.y = 0.4;
estatico.updateMatrix();              // se compone una vez
estatico.matrixAutoUpdate = false;    // y ya no se recompone nunca mas

// Si mas adelante hay que moverlo, hay que pedirlo explicitamente.
function moverEstatico(objeto, x, y, z) {
  objeto.position.set(x, y, z);
  objeto.updateMatrix();              // sin esto, el cambio no tiene ningun efecto
}
