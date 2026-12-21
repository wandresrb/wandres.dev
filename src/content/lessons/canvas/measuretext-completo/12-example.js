// Alto de linea consistente, independiente del contenido
function altoDeLinea(ctx) {
  const m = ctx.measureText('Hxg');
  return m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
}
