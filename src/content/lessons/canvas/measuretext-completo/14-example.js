function creadorDeMedidor(ctx) {
  const cache = new Map();
  const MAX = 5000;
  return function medir(texto) {
    const clave = ctx.font + ' ' + ctx.textAlign + ' ' + texto;
    let m = cache.get(clave);
    if (m === undefined) {
      const t = ctx.measureText(texto);
      m = {
        width: t.width,
        izq: t.actualBoundingBoxLeft,
        der: t.actualBoundingBoxRight,
        asc: t.actualBoundingBoxAscent,
        desc: t.actualBoundingBoxDescent,
        fAsc: t.fontBoundingBoxAscent,
        fDesc: t.fontBoundingBoxDescent,
      };
      if (cache.size >= MAX) cache.clear();
      cache.set(clave, m);
    }
    return m;
  };
}
