function etiquetaSinGirar(ctx, texto) {
  const m = ctx.getTransform();
  ctx.save();
  // Conservar solo la traslacion y la escala de la densidad
  ctx.setTransform(1, 0, 0, 1, m.e, m.f);
  ctx.font = '13px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#cdd6f4';
  ctx.fillText(texto, 0, -4);
  ctx.restore();
}
