import * as THREE from 'three';

export const NIVELES = {
  bajo: {
    escalaPixel: 1.0,
    sombras: false,
    tamanoSombra: 512,
    anisotropia: 1,
    postproceso: false,
    maxLuces: 2,
    segmentosCurva: 16,
  },
  medio: {
    escalaPixel: 1.5,
    sombras: true,
    tamanoSombra: 1024,
    anisotropia: 4,
    postproceso: false,
    maxLuces: 4,
    segmentosCurva: 32,
  },
  alto: {
    escalaPixel: 2.0,
    sombras: true,
    tamanoSombra: 2048,
    anisotropia: 8,
    postproceso: true,
    maxLuces: 6,
    segmentosCurva: 64,
  },
};

export function aplicarNivel(nombre, { renderer, scene, composer, luces }) {
  const n = NIVELES[nombre];

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, n.escalaPixel));
  renderer.shadowMap.enabled = n.sombras;

  for (const luz of luces) {
    luz.castShadow = n.sombras && luz.userData.puedeProyectar === true;
    if (luz.shadow) {
      luz.shadow.mapSize.setScalar(n.tamanoSombra);
      // Forzar la reconstruccion del mapa con el nuevo tamano
      luz.shadow.map?.dispose();
      luz.shadow.map = null;
    }
  }

  scene.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m.map) m.map.anisotropy = n.anisotropia;
    }
  });

  if (composer) composer.enabled = n.postproceso;

  return n;
}
