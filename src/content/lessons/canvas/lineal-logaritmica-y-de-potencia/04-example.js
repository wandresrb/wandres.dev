function escalaLog({ dominio: [d0, d1], rango: [r0, r1], base = 10 }) {
  const lb = Math.log(base);
  const l0 = Math.log(d0) / lb, l1 = Math.log(d1) / lb;
  const escala = (x) => r0 + ((Math.log(x) / lb - l0) / (l1 - l0)) * (r1 - r0);
  escala.invert = (y) => Math.pow(base, l0 + ((y - r0) / (r1 - r0)) * (l1 - l0));
  return escala;
}
