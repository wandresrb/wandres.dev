import * as THREE from 'three';

export function ajustar(renderer, camera, ancho, alto) {
  renderer.setSize(ancho, alto);
  camera.aspect = ancho / alto;
  camera.updateProjectionMatrix();      // sin esto, las dos lineas anteriores no sirven
}
