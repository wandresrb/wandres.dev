function centrarOptico(ctx, texto, cx, cy) {
  const m = ctx.measureText(texto);
  const alto = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const y = cy + alto / 2 - m.actualBoundingBoxDescent;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(texto, cx, y);
}
