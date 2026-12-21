import * as THREE from 'three';

const _objetivo = new THREE.Quaternion();

/**
 * Suavizado de orientacion independiente de la tasa de fotogramas.
 * lambda controla la rapidez: valores altos convergen antes.
 */
export function amortiguarOrientacion(objeto, orientacionDeseada, lambda, dt) {
  const t = 1 - Math.exp(-lambda * dt);
  objeto.quaternion.slerp(orientacionDeseada, t);
}

/** Giro con velocidad angular maxima, util para torretas y vehiculos. */
export function girarConLimite(objeto, orientacionDeseada, radianesPorSegundo, dt) {
  objeto.quaternion.rotateTowards(orientacionDeseada, radianesPorSegundo * dt);
}

// Comprobacion: dos pasos de 16 ms equivalen a uno de 32 ms.
const a = new THREE.Quaternion();
const b = new THREE.Quaternion();
_objetivo.setFromAxisAngle(new THREE.Vector3(0, 1, 0), 1.5);

a.slerp(_objetivo, 1 - Math.exp(-6 * 0.016));
a.slerp(_objetivo, 1 - Math.exp(-6 * 0.016));
b.slerp(_objetivo, 1 - Math.exp(-6 * 0.032));

console.log('diferencia entre ambos caminos:', a.angleTo(b).toFixed(9));  // ~0
