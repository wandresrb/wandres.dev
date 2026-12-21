function margenDe(o) {
  let m = 1;                                    // antialiasing
  if (o.grosor) m += o.grosor / 2 * (o.union === 'miter' ? (o.miterLimit ?? 10) : 1);
  if (o.sombraDesenfoque) {
    m += o.sombraDesenfoque + Math.max(Math.abs(o.sombraX ?? 0), Math.abs(o.sombraY ?? 0));
  }
  return Math.ceil(m);
}
