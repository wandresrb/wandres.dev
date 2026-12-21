function dibujarDepuracion(ctx, regiones, ancho, alto) {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#f38ba8';
  ctx.fillStyle = 'rgba(243, 139, 168, 0.12)';
  let sucia = 0;
  for (const r of regiones) {
    ctx.fillRect(r.x, r.y, r.ancho, r.alto);
    ctx.strokeRect(r.x + 0.5, r.y + 0.5, r.ancho - 1, r.alto - 1);
    sucia += r.ancho * r.alto;
  }
  ctx.fillStyle = '#f38ba8';
  ctx.font = '12px monospace';
  ctx.fillText(`${regiones.length} regiones, ${(sucia / (ancho * alto) * 100).toFixed(1)}%`, 8, 16);
  ctx.restore();
}
