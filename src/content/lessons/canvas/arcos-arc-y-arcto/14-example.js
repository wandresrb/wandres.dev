// Rectangulo con esquinas redondeadas usando arcTo
function rectRedondeado(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);   // esquina superior derecha
  ctx.arcTo(x + w, y + h, x,     y + h, r);   // inferior derecha
  ctx.arcTo(x,     y + h, x,     y,     r);   // inferior izquierda
  ctx.arcTo(x,     y,     x + w, y,     r);   // superior izquierda
  ctx.closePath();
}

rectRedondeado(ctx, 20, 20, 220, 120, 24);
ctx.fillStyle = '#a6e3a1';
ctx.fill();
