const [ancho, alto, prof] = [160, 90, 64];
const datos = new Uint16Array(ancho * alto * prof * 4);   // rgba16float
// ... rellenar datos ...

device.queue.writeTexture(
  { texture: volumen },
  datos,
  {
    bytesPerRow:  ancho * 4 * 2,   // 4 canales × 2 bytes por canal
    rowsPerImage: alto,            // filas por slice
  },
  [ancho, alto, prof],
);
