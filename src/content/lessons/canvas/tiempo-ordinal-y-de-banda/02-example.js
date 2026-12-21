function escalaTiempo({ dominio: [d0, d1], rango: [r0, r1] }) {
  const t0 = +d0, t1 = +d1;
  const escala = (fecha) => r0 + ((+fecha - t0) / (t1 - t0)) * (r1 - r0);
  escala.invert = (y) => new Date(t0 + ((y - r0) / (r1 - r0)) * (t1 - t0));
  return escala;
}
