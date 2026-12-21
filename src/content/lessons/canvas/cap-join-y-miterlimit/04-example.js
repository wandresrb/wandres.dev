// Progreso circular con extremos redondeados: hay que compensar el desborde
function progreso(ctx, cx, cy, r, fraccion, grosor = 14) {
  const compensacion = grosor / 2 / r;      // el semicirculo en radianes
  const inicio = -Math.PI / 2 + compensacion;
  const total = Math.PI * 2 - compensacion * 2;
  ctx.lineCap = 'round';
  ctx.lineWidth = grosor;
  ctx.strokeStyle = '#313244';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  if (fraccion <= 0) return;
  ctx.strokeStyle = '#a6e3a1';
  ctx.beginPath();
  ctx.arc(cx, cy, r, inicio, inicio + total * Math.min(1, fraccion));
  ctx.stroke();
}
