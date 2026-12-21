function escalaSimlog({ dominio: [d0, d1], rango: [r0, r1], constante = 1 }) {
  const t = (x) => Math.sign(x) * Math.log1p(Math.abs(x) / constante);
  const t0 = t(d0), t1 = t(d1);
  const escala = (x) => r0 + ((t(x) - t0) / (t1 - t0)) * (r1 - r0);
  escala.invert = (y) => {
    const v = t0 + ((y - r0) / (r1 - r0)) * (t1 - t0);
    return Math.sign(v) * constante * Math.expm1(Math.abs(v));
  };
  return escala;
}
