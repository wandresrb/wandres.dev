function marcasLog(d0, d1, base = 10) {
  const marcas = [];
  const e0 = Math.floor(Math.log(d0) / Math.log(base));
  const e1 = Math.ceil(Math.log(d1) / Math.log(base));
  for (let e = e0; e <= e1; e++) {
    const p = Math.pow(base, e);
    for (let m = 1; m < base; m++) {
      const v = m * p;
      if (v >= d0 && v <= d1) marcas.push({ valor: v, mayor: m === 1 });
    }
  }
  return marcas;
}
