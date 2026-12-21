function desempaquetar(bytes, ancho, alto, bytesPorFila, bytesPorPixel) {
  const salida = new Uint8Array(ancho * alto * bytesPorPixel);
  const anchoUtil = ancho * bytesPorPixel;
  for (let y = 0; y < alto; y++) {
    salida.set(
      bytes.subarray(y * bytesPorFila, y * bytesPorFila + anchoUtil),
      y * anchoUtil
    );
  }
  return salida;
}
