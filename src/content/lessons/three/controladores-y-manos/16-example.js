import * as THREE from 'three';

const raycaster = new THREE.Raycaster();

function intersecar(controlador) {
  controlador.updateMatrixWorld();
  raycaster.setFromXRController(controlador);
  return raycaster.intersectObjects(interactivos, false);
}
