import * as THREE from 'three';

function gradienteDeTonos(tonos) {
  // Un texel por tono, del mas oscuro al mas claro.
  const datos = new Uint8Array(tonos);
  for (let i = 0; i < tonos; i++) {
    datos[i] = Math.round((i / (tonos - 1)) * 255);
  }

  const textura = new THREE.DataTexture(datos, tonos, 1, THREE.RedFormat);
  textura.minFilter = THREE.NearestFilter;
  textura.magFilter = THREE.NearestFilter;
  textura.generateMipmaps = false;
  textura.needsUpdate = true;
  return textura;
}

const material = new THREE.MeshToonMaterial({
  color: 0xcba6f7,
  gradientMap: gradienteDeTonos(3)
});
