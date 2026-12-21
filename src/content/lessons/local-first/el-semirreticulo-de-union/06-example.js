// Producto: el vector de versiones es un semirreticulo de maximos
const joinVector = (a, b) => {
  const claves = new Set([...Object.keys(a), ...Object.keys(b)]);
  const r = {};
  for (const k of claves) r[k] = Math.max(a[k] ?? 0, b[k] ?? 0);
  return r;
};

// Mapa: union de claves, join en los valores compartidos
const joinMapa = (a, b, joinValor) => {
  const r = { ...a };
  for (const [k, v] of Object.entries(b)) {
    r[k] = k in a ? joinValor(a[k], v) : v;
  }
  return r;
};
