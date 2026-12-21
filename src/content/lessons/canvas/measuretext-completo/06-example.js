function cajaDeTexto(ctx, texto, x, y) {
  const m = ctx.measureText(texto);
  return {
    x: x - m.actualBoundingBoxLeft,
    y: y - m.actualBoundingBoxAscent,
    ancho: m.actualBoundingBoxLeft + m.actualBoundingBoxRight,
    alto: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent,
  };
}
