function aplicarFiltro(ctx, x, y, ancho, alto, porPixel) {
  const imagen = ctx.getImageData(x, y, ancho, alto);
  const d = imagen.data;                 // variable local, no la propiedad
  const n = d.length;
  for (let i = 0; i < n; i += 4) {
    porPixel(d, i);                       // sin crear objetos
  }
  ctx.putImageData(imagen, x, y);
  return imagen;
}

// Uso: subir el contraste
const factor = 1.35, centro = 128 * (1 - factor);
aplicarFiltro(ctx, 0, 0, W, H, (d, i) => {
  d[i]     = d[i]     * factor + centro;
  d[i + 1] = d[i + 1] * factor + centro;
  d[i + 2] = d[i + 2] * factor + centro;
});
