import * as THREE from 'three';

let hayQueDibujar = true;
let fotogramasPendientes = 0;

/** Marca la escena como sucia. Llámalo desde cualquier cambio. */
export function invalidar(fotogramas = 2) {
  fotogramasPendientes = Math.max(fotogramasPendientes, fotogramas);
  hayQueDibujar = true;
}

export function arrancar(renderer, scene, camera, actualizar) {
  renderer.setAnimationLoop((tiempo) => {
    const huboMovimiento = actualizar(tiempo);   // devuelve true si algo cambio
    if (huboMovimiento) invalidar();

    if (!hayQueDibujar) return;

    renderer.render(scene, camera);

    fotogramasPendientes -= 1;
    if (fotogramasPendientes <= 0) hayQueDibujar = false;
  });
}

// Los eventos que deben invalidar la escena.
window.addEventListener('resize', () => invalidar());
document.addEventListener('visibilitychange', () => invalidar());
