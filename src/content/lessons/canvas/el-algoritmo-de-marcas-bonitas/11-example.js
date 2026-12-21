function redondearDominio(d0, d1, contador = 10) {
  let previo = NaN;
  for (let k = 0; k < 10; k++) {
    const inc = incrementoDeMarca(d0, d1, contador);
    if (inc === previo || inc === 0 || !Number.isFinite(inc)) break;
    if (inc > 0) {
      d0 = Math.floor(d0 / inc) * inc;
      d1 = Math.ceil(d1 / inc) * inc;
    } else {
      const inv = -inc;
      d0 = Math.floor(d0 * inv) / inv;
      d1 = Math.ceil(d1 * inv) / inv;
    }
    previo = inc;
  }
  return [d0, d1];
}
