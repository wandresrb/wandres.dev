/** Dibuja la ruta como si se estuviera trazando, de 0 a 1. */
function trazarProgresivo(ctx, longitud, progreso) {
  ctx.setLineDash([longitud, longitud]);
  ctx.lineDashOffset = longitud * (1 - progreso);
  ctx.stroke();
  ctx.setLineDash([]);
}
