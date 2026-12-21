import * as THREE from 'three';

const ANCHO = 256;
const ALTO = 256;
const CAPAS = 8;

// Un unico buffer con todas las capas consecutivas
const datos = new Uint8Array(ANCHO * ALTO * 4 * CAPAS);
for (let capa = 0; capa < CAPAS; capa++) {
  const base = capa * ANCHO * ALTO * 4;
  for (let i = 0; i < ANCHO * ALTO; i++) {
    datos[base + i * 4 + 0] = (capa * 32) % 256;
    datos[base + i * 4 + 1] = 128;
    datos[base + i * 4 + 2] = 255 - (capa * 32) % 256;
    datos[base + i * 4 + 3] = 255;
  }
}

const arrayTex = new THREE.DataArrayTexture(datos, ANCHO, ALTO, CAPAS);
arrayTex.format = THREE.RGBAFormat;
arrayTex.type = THREE.UnsignedByteType;
arrayTex.needsUpdate = true;
