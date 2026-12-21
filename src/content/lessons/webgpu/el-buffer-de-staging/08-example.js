function tamanoStagingParaTextura(ancho, alto, bytesPorPixel) {
  const bytesPorFila = Math.ceil(ancho * bytesPorPixel / 256) * 256;
  return { bytesPorFila, tamano: bytesPorFila * alto };
}

const { bytesPorFila, tamano } = tamanoStagingParaTextura(640, 480, 4);
// ancho 640 * 4 = 2560 bytes, que ya es multiplo de 256: sin relleno.
// Con ancho 500: 2000 bytes -> 2048 por fila, 48 de relleno.
