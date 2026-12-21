function marcas(d0, d1, contador = 10) {
  if (!(d1 > d0)) return [d0];
  const inc = incrementoDeMarca(d0, d1, contador);
  const salida = [];
  if (inc > 0) {
    const i0 = Math.ceil(d0 / inc), i1 = Math.floor(d1 / inc);
    for (let i = i0; i <= i1; i++) salida.push(i * inc);
  } else {
    const inv = -inc;
    const i0 = Math.ceil(d0 * inv), i1 = Math.floor(d1 * inv);
    for (let i = i0; i <= i1; i++) salida.push(i / inv);
  }
  return salida;
}
