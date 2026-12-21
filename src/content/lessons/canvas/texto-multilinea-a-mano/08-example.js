/**
 * Divide texto en lineas que caben en maxAncho.
 * Respeta saltos explicitos, parte palabras demasiado largas por grafemas
 * y funciona en escrituras sin espacios.
 */
function ajustarTexto(ctx, texto, maxAncho, idioma = 'es') {
  const segPalabra = new Intl.Segmenter(idioma, { granularity: 'word' });
  const segGrafema = new Intl.Segmenter(idioma, { granularity: 'grapheme' });
  const anchoDe = new Map();
  const medir = s => {
    let w = anchoDe.get(s);
    if (w === undefined) { w = ctx.measureText(s).width; anchoDe.set(s, w); }
    return w;
  };

  const lineas = [];

  for (const parrafo of texto.split('\n')) {
    if (parrafo === '') { lineas.push(''); continue; }

    let linea = '', anchoLinea = 0;
    const empujar = () => { lineas.push(linea); linea = ''; anchoLinea = 0; };

    for (const { segment } of segPalabra.segment(parrafo)) {
      const w = medir(segment);

      // La pieza sola no cabe: partirla por grafemas
      if (w > maxAncho) {
        if (linea) empujar();
        let trozo = '', anchoTrozo = 0;
        for (const g of segGrafema.segment(segment)) {
          const wg = medir(g.segment);
          if (anchoTrozo + wg > maxAncho && trozo) {
            lineas.push(trozo); trozo = ''; anchoTrozo = 0;
          }
          trozo += g.segment; anchoTrozo += wg;
        }
        linea = trozo; anchoLinea = anchoTrozo;
        continue;
      }

      if (anchoLinea + w > maxAncho && linea) {
        empujar();
        if (/^\s+$/.test(segment)) continue;   // no arrastrar espacios al inicio
      }
      linea += segment;
      anchoLinea += w;
    }
    if (linea) lineas.push(linea.trimEnd());
  }
  return lineas;
}
