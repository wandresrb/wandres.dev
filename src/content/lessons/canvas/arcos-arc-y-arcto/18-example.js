// Bocadillo con pico y esquinas redondeadas
function bocadillo(ctx, x, y, w, h, r, pico = 14) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.lineTo(x + 42, y + h);
  ctx.lineTo(x + 28, y + h + pico);           // el pico
  ctx.lineTo(x + 26, y + h);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
