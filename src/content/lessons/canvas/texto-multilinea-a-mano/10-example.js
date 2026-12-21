function pintarParrafo(ctx, texto, x, y, maxAncho, opciones = {}) {
  const { interlineado = 1.4, alineacion = 'left', idioma = 'es' } = opciones;
  const lineas = ajustarTexto(ctx, texto, maxAncho, idioma);

  // Alto de linea consistente: metricas de FUENTE, no de tinta
  const m = ctx.measureText('Hxg');
  const altoFuente = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
  const paso = altoFuente * interlineado;

  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = alineacion === 'center' ? 'center'
                : alineacion === 'right' ? 'right' : 'left';
  const xBase = alineacion === 'center' ? x + maxAncho / 2
              : alineacion === 'right' ? x + maxAncho : x;

  let cursorY = y + m.fontBoundingBoxAscent;
  for (const linea of lineas) {
    ctx.fillText(linea, xBase, cursorY);
    cursorY += paso;
  }
  return { lineas: lineas.length, alto: lineas.length * paso };
}
