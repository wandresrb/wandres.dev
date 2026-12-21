let desfase = 0;
function animarSeleccion(rect) {
  desfase -= 1;
  ctx.save();
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = desfase;
  ctx.strokeStyle = '#f9e2af';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rect.x + 0.5, rect.y + 0.5, rect.w, rect.h);
  ctx.restore();
  requestAnimationFrame(() => animarSeleccion(rect));
}
