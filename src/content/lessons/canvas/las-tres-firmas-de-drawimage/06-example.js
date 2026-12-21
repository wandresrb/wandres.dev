function dibujarSeguro(ctx, img, ...args) {
  if (!img) return false;
  const listo = img instanceof HTMLImageElement
    ? img.complete && img.naturalWidth > 0
    : true;
  if (!listo) return false;
  try { ctx.drawImage(img, ...args); return true; }
  catch { return false; }
}
