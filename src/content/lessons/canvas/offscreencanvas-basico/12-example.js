function crearLienzo(ancho, alto) {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(ancho, alto);
  }
  const c = document.createElement('canvas');
  c.width = ancho; c.height = alto;
  return c;
}
