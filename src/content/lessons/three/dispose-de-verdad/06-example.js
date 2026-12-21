import * as THREE from 'three';

export function destruirEscena({ renderer, scene, composer, pmrem, loaders }) {
  // 1. Parar el bucle antes que nada: un frame tardio sobre recursos
  //    liberados produce errores de WebGL dificiles de rastrear.
  renderer.setAnimationLoop(null);

  // 2. El grafo completo
  liberarSubarbol(scene);

  // 3. Fondo y entorno: no son hijos de nadie
  if (scene.background?.isTexture) scene.background.dispose();
  if (scene.environment?.isTexture) scene.environment.dispose();
  scene.background = null;
  scene.environment = null;
  scene.clear();

  // 4. Post-procesado: cada pass puede tener render targets propios
  if (composer) {
    for (const pass of composer.passes) {
      if (typeof pass.dispose === 'function') pass.dispose();
    }
    composer.dispose();
  }

  // 5. El generador de PMREM guarda su propio render target
  if (pmrem) pmrem.dispose();

  // 6. Los loaders con workers: DRACOLoader y KTX2Loader arrancan hilos
  for (const l of loaders ?? []) {
    if (typeof l.dispose === 'function') l.dispose();
  }

  // 7. La cache de ficheros descargados vive en un modulo global
  THREE.Cache.clear();

  // 8. El renderer: libera programas, listas de render y estado interno
  renderer.dispose();

  // 9. Y por ultimo, el contexto WebGL en si
  renderer.forceContextLoss();
  renderer.domElement.remove();
}
