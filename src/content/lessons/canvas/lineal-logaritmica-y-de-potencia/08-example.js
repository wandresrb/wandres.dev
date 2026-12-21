function escalaPow({ dominio: [d0, d1], rango: [r0, r1], exponente = 1 }) {
  const t = (x) => Math.sign(x) * Math.pow(Math.abs(x), exponente);
  const t0 = t(d0), t1 = t(d1);
  const escala = (x) => r0 + ((t(x) - t0) / (t1 - t0)) * (r1 - r0);
  escala.invert = (y) => {
    const v = t0 + ((y - r0) / (r1 - r0)) * (t1 - t0);
    return Math.sign(v) * Math.pow(Math.abs(v), 1 / exponente);
  };
  return escala;
}
