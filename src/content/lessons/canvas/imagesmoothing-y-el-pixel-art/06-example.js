function dibujarPixelArt(ctx, sprite, x, y, escalaDeseada, dpr) {
  const escalaReal = Math.max(1, Math.round(escalaDeseada * dpr));
  const escalaLogica = escalaReal / dpr;
  ctx.imageSmoothingEnabled = false;
  // Posicion redondeada al pixel FISICO
  const px = Math.round(x * dpr) / dpr;
  const py = Math.round(y * dpr) / dpr;
  ctx.drawImage(sprite, px, py,
                sprite.width * escalaLogica, sprite.height * escalaLogica);
}
