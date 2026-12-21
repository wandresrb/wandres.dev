import * as THREE from 'three';

// Textura blanca de 1x1 compartida: sirve como aoMap neutro
const blanco = new THREE.DataTexture(
  new Uint8Array([255, 255, 255, 255]),
  1,
  1,
  THREE.RGBAFormat,
);
blanco.needsUpdate = true;

function normalizarMateriales(raiz) {
  raiz.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m.isMeshStandardMaterial && m.aoMap === null) {
        m.aoMap = blanco;
        m.needsUpdate = true;
      }
    }
  });
}
