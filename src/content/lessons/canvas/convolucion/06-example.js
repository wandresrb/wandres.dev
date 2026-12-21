function sobel(imagen) {
  const gx = convolucionar(imagen, NUCLEOS.sobelX, 3, 1, 0);
  const gy = convolucionar(imagen, NUCLEOS.sobelY, 3, 1, 0);
  const out = new Uint8ClampedArray(imagen.data.length);
  for (let i = 0; i < out.length; i += 4) {
    const m = Math.hypot(gx.data[i] - 0, gy.data[i] - 0);
    out[i] = out[i + 1] = out[i + 2] = m;
    out[i + 3] = 255;
  }
  return new ImageData(out, imagen.width, imagen.height);
}
