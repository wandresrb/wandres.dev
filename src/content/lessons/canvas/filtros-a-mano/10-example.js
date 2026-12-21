function floydSteinberg(ctx, x, y, w, h, niveles = 2) {
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  const paso = 255 / (niveles - 1);
  // Trabajamos sobre luminancia en un array de floats para acumular el error
  const luz = new Float32Array(w * h);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    luz[p] = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  }
  for (let fy = 0; fy < h; fy++) {
    for (let fx = 0; fx < w; fx++) {
      const p = fy * w + fx;
      const viejo = luz[p];
      const nuevo = Math.round(viejo / paso) * paso;
      luz[p] = nuevo;
      const error = viejo - nuevo;
      // Repartir el error segun el nucleo de Floyd-Steinberg
      if (fx + 1 < w)              luz[p + 1]         += error * 7 / 16;
      if (fy + 1 < h) {
        if (fx > 0)                luz[p + w - 1]     += error * 3 / 16;
                                   luz[p + w]         += error * 5 / 16;
        if (fx + 1 < w)            luz[p + w + 1]     += error * 1 / 16;
      }
    }
  }
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    d[i] = d[i + 1] = d[i + 2] = luz[p];
  }
  ctx.putImageData(img, x, y);
}
