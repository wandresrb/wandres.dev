function escalaLineal({ dominio = [0, 1], rango = [0, 1] } = {}) {
  let [d0, d1] = dominio;
  let [r0, r1] = rango;
  let recortar = false;

  function escala(x) {
    if (d1 === d0) return (r0 + r1) / 2;          // dominio degenerado
    let t = (x - d0) / (d1 - d0);
    if (recortar) t = Math.min(1, Math.max(0, t));
    return r0 + t * (r1 - r0);
  }

  escala.invert = (y) => {
    if (r1 === r0) return (d0 + d1) / 2;
    let t = (y - r0) / (r1 - r0);
    if (recortar) t = Math.min(1, Math.max(0, t));
    return d0 + t * (d1 - d0);
  };

  escala.dominio = (v) => (v ? ([d0, d1] = v, escala) : [d0, d1]);
  escala.rango   = (v) => (v ? ([r0, r1] = v, escala) : [r0, r1]);
  escala.recortar = (v) => (v === undefined ? recortar : (recortar = v, escala));

  return escala;
}
