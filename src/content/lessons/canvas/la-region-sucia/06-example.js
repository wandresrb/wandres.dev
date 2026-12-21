function dibujarRegion(ctx, escena, r) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x, r.y, r.ancho, r.alto);
  ctx.clip();                                   // 1. limitar todo lo que sigue

  ctx.clearRect(r.x, r.y, r.ancho, r.alto);     // 2. borrar solo ahi
  dibujarFondo(ctx, r);                         // 3. el fondo de esa zona

  for (const id of escena.orden) {              // 4. TODO lo que toca la region
    const o = escena.porId.get(id);
    if (!intersecta(cajaConMargen(o), r)) continue;
    dibujarObjeto(ctx, o);
  }
  ctx.restore();
}

function intersecta(a, r) {
  return a.x < r.x + r.ancho && a.x + a.ancho > r.x &&
         a.y < r.y + r.alto  && a.y + a.alto  > r.y;
}
