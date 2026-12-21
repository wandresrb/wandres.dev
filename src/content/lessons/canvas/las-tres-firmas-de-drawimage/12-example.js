/** modo: 'contain' cabe entera con bandas; 'cover' llena y recorta. */
function dibujarAjustado(ctx, img, x, y, w, h, modo = 'cover') {
  const iw = img.naturalWidth ?? img.width;
  const ih = img.naturalHeight ?? img.height;
  const escala = modo === 'cover'
    ? Math.max(w / iw, h / ih)
    : Math.min(w / iw, h / ih);
  const dw = iw * escala, dh = ih * escala;
  const dx = x + (w - dw) / 2, dy = y + (h - dh) / 2;

  if (modo === 'cover') {
    // Recortar en origen es mejor que confiar en el clip: menos pixeles movidos
    const sw = w / escala, sh = h / escala;
    const sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  } else {
    ctx.drawImage(img, dx, dy, dw, dh);
  }
}
