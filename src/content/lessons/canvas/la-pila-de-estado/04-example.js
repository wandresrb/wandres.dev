function pintarFigura(ctx, f) {
  ctx.save();
  ctx.translate(f.x, f.y);
  if (!f.visible) return;      // FUGA: sale sin restaurar
  ctx.fillRect(0, 0, f.w, f.h);
  ctx.restore();
}
