import * as THREE from 'three';

// Vectores temporales reutilizados: ni una reserva dentro del bucle.
const _direccion = new THREE.Vector3();
const _posicionMundo = new THREE.Vector3();

export function actualizarSeguidores(seguidores, objetivo, delta) {
  objetivo.getWorldPosition(_posicionMundo);

  for (const seguidor of seguidores) {
    _direccion.subVectors(_posicionMundo, seguidor.position);
    const distancia = _direccion.length();
    if (distancia < 0.001) continue;

    _direccion.divideScalar(distancia);           // normalizar sin recalcular la longitud
    seguidor.position.addScaledVector(_direccion, delta * 2);
  }
}
