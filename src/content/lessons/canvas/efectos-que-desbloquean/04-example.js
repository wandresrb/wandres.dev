function foco(ctx, ancho, alto, x, y, radio, oscuridad = 0.82) {
  // Capa de oscuridad
  ctx.save();
  ctx.fillStyle = `rgba(17,17,27,${oscuridad})`;
  ctx.fillRect(0, 0, ancho, alto);

  // Abrir el hueco con un degradado radial: borde suave
  ctx.globalCompositeOperation = 'destination-out';
  const g = ctx.createRadialGradient(x, y, radio * 0.35, x, y, radio);
  g.addColorStop(0, 'rgba(0,0,0,1)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - radio, y - radio, radio * 2, radio * 2);
  ctx.restore();
}
