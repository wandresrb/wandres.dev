/** Devuelve true si un canvas de ese tamano es realmente utilizable. */
function cabeCanvas(ancho, alto) {
  const c = document.createElement('canvas');
  c.width = ancho;
  c.height = alto;
  // Si el navegador trunco las dimensiones, ya sabemos que no cabe
  if (c.width !== ancho || c.height !== alto) return false;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  ctx.fillStyle = '#fff';
  ctx.fillRect(ancho - 1, alto - 1, 1, 1);
  const ok = ctx.getImageData(ancho - 1, alto - 1, 1, 1).data[3] === 255;
  c.width = c.height = 0;    // liberar el buffer cuanto antes
  return ok;
}
