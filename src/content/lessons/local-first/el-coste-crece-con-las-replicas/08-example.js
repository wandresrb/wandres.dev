// Transponer: un registro por replica con todos sus contadores dentro
function fusionarTranspuesto(a, b) {
  const salida = { ...a };
  for (const r of Object.keys(b)) {
    const juntos = { ...(salida[r] ?? {}) };
    for (const clave of Object.keys(b[r])) {
      juntos[clave] = Math.max(juntos[clave] ?? 0, b[r][clave]);
    }
    salida[r] = juntos;
  }
  return salida;
}

function valorDe(estado, clave) {
  return Object.values(estado).reduce((s, c) => s + (c[clave] ?? 0), 0);
}
