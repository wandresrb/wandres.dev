// Cada campo lleva su propia historia y se fusiona por separado
function fusionarDocumento(a, b, politicas) {
  const campos = new Set([...Object.keys(a), ...Object.keys(b)]);
  const salida = {};
  for (const c of campos) {
    if (!(c in a)) { salida[c] = b[c]; continue; }
    if (!(c in b)) { salida[c] = a[c]; continue; }
    salida[c] = politicas[c] ? politicas[c](a[c], b[c]) : fusionarMultivalor([a[c]], [b[c]]);
  }
  return salida;
}
