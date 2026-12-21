function escalaBanda({ dominio, rango: [r0, r1],
                       paddingInner = 0.1, paddingOuter = 0.1, align = 0.5 }) {
  const n = dominio.length;
  const total = r1 - r0;
  const paso = total / Math.max(1, n - paddingInner + paddingOuter * 2);
  const ancho = paso * (1 - paddingInner);
  const inicio = r0 + (total - (paso * n - paso * paddingInner)) * align;

  const indice = new Map(dominio.map((d, i) => [String(d), i]));
  const escala = (x) => {
    const i = indice.get(String(x));
    return i === undefined ? undefined : inicio + i * paso;
  };
  escala.ancho = () => ancho;
  escala.paso  = () => paso;
  escala.centro = (x) => {
    const p = escala(x);
    return p === undefined ? undefined : p + ancho / 2;
  };
  return escala;
}
