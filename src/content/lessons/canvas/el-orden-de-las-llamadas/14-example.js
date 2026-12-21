function pintarFigura(f) {
  ctx.save();
  ctx.fillStyle = f.color;
  ctx.globalAlpha = f.opacidad;
  ctx.fillRect(f.x, f.y, f.w, f.h);
  ctx.restore();     // el contexto queda como estaba
}
