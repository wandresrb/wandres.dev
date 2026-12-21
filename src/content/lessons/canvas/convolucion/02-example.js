function convolucionar(imagen, nucleo, lado, divisor, sesgo = 0) {
  const { width: w, height: h, data: src } = imagen;
  const salida = new Uint8ClampedArray(src.length);
  const medio = Math.floor(lado / 2);
  const div = divisor || nucleo.reduce((a, b) => a + b, 0) || 1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let ky = 0; ky < lado; ky++) {
        for (let kx = 0; kx < lado; kx++) {
          // Borde por repeticion: se fija a los limites
          const sy = Math.min(h - 1, Math.max(0, y + ky - medio));
          const sx = Math.min(w - 1, Math.max(0, x + kx - medio));
          const i = (sy * w + sx) * 4;
          const peso = nucleo[ky * lado + kx];
          r += src[i]     * peso;
          g += src[i + 1] * peso;
          b += src[i + 2] * peso;
        }
      }
      const o = (y * w + x) * 4;
      salida[o]     = r / div + sesgo;
      salida[o + 1] = g / div + sesgo;
      salida[o + 2] = b / div + sesgo;
      salida[o + 3] = src[o + 3];      // el alfa se conserva
    }
  }
  return new ImageData(salida, w, h);
}
