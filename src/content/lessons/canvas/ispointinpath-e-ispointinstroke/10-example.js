function tocaLinea(ctx, ruta, x, y, tolerancia = 10) {
  const previo = ctx.lineWidth;
  ctx.lineWidth = Math.max(previo, tolerancia);
  const dentro = ctx.isPointInStroke(ruta, x, y);
  ctx.lineWidth = previo;
  return dentro;
}
