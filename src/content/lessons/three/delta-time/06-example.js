import * as THREE from 'three';

let alturaActual = 0;
let alturaObjetivo = 3;

export function actualizarAltura(dt) {
  // lambda alto converge rapido; 5 es un valor comodo para una camara.
  alturaActual = THREE.MathUtils.damp(alturaActual, alturaObjetivo, 5, dt);
  return alturaActual;
}

// Comprobacion de que la formula es independiente de la tasa de fotogramas.
let a = 0;
let b = 0;
a = THREE.MathUtils.damp(a, 10, 5, 0.016);
a = THREE.MathUtils.damp(a, 10, 5, 0.016);
b = THREE.MathUtils.damp(b, 10, 5, 0.032);
console.log('dos pasos frente a uno doble:', Math.abs(a - b).toFixed(12));
