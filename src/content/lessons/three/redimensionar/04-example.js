import * as THREE from 'three';

/**
 * Ajusta el buffer al tamano real de presentacion. Devuelve true si cambio algo.
 * El canvas debe tener su tamano definido por CSS, por ejemplo width y height al 100%.
 */
export function redimensionarSiHaceFalta(renderer, camera) {
  const canvas = renderer.domElement;
  const anchoCss = canvas.clientWidth;
  const altoCss = canvas.clientHeight;
  if (anchoCss === 0 || altoCss === 0) return false;

  const dpr = Math.min(window.devicePixelRatio, 2);
  const anchoBuffer = Math.floor(anchoCss * dpr);
  const altoBuffer = Math.floor(altoCss * dpr);

  if (canvas.width === anchoBuffer && canvas.height === altoBuffer) return false;

  renderer.setPixelRatio(dpr);
  renderer.setSize(anchoCss, altoCss, false);   // false: el CSS manda sobre el estilo
  camera.aspect = anchoCss / altoCss;
  camera.updateProjectionMatrix();
  return true;
}

// Uso dentro del bucle.
export function arrancar(renderer, scene, camera) {
  renderer.setAnimationLoop(() => {
    redimensionarSiHaceFalta(renderer, camera);
    renderer.render(scene, camera);
  });
}
