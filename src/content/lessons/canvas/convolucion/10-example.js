function gaussiano1D(radio) {
  const sigma = radio / 3;
  const lado = radio * 2 + 1;
  const k = new Float32Array(lado);
  let suma = 0;
  for (let i = 0; i < lado; i++) {
    const x = i - radio;
    k[i] = Math.exp(-(x * x) / (2 * sigma * sigma));
    suma += k[i];
  }
  for (let i = 0; i < lado; i++) k[i] /= suma;
  return k;
}

function desenfoqueSeparable(imagen, radio) {
  const k = gaussiano1D(radio);
  const { width: w, height: h } = imagen;
  const paso1 = new Uint8ClampedArray(imagen.data.length);
  const paso2 = new Uint8ClampedArray(imagen.data.length);
  const src = imagen.data;

  // Pasada horizontal
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < k.length; i++) {
        const sx = Math.min(w - 1, Math.max(0, x + i - radio));
        const p = (y * w + sx) * 4;
        r += src[p] * k[i]; g += src[p + 1] * k[i]; b += src[p + 2] * k[i];
      }
      const o = (y * w + x) * 4;
      paso1[o] = r; paso1[o + 1] = g; paso1[o + 2] = b; paso1[o + 3] = src[o + 3];
    }
  }
  // Pasada vertical
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 0, g = 0, b = 0;
      for (let i = 0; i < k.length; i++) {
        const sy = Math.min(h - 1, Math.max(0, y + i - radio));
        const p = (sy * w + x) * 4;
        r += paso1[p] * k[i]; g += paso1[p + 1] * k[i]; b += paso1[p + 2] * k[i];
      }
      const o = (y * w + x) * 4;
      paso2[o] = r; paso2[o + 1] = g; paso2[o + 2] = b; paso2[o + 3] = paso1[o + 3];
    }
  }
  return new ImageData(paso2, w, h);
}
