import * as THREE from 'three';
import WebGL from 'three/addons/capabilities/WebGL.js';

export function montarVisor(contenedor, { limitePrimerRenderMs = 1500 } = {}) {
  if (!WebGL.isWebGL2Available()) {
    contenedor.dataset.modo = 'alternativa';
    return null;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    contenedor.dataset.modo = 'alternativa';
    return null;
  }

  const escena = construirEscena(renderer, contenedor);

  const t0 = performance.now();
  renderer.render(escena.scene, escena.camera);
  const coste = performance.now() - t0;

  if (coste > limitePrimerRenderMs) {
    escena.destruir();
    contenedor.dataset.modo = 'alternativa';
    return null;
  }

  contenedor.dataset.modo = '3d';
  conectarPerdidaDeContexto(renderer, escena);
  renderer.setAnimationLoop(escena.frame);
  return escena;
}
