// Basada en estado: la fusion es el supremo de la reticula
function fusionarContador(a, b) {
  const claves = new Set([...Object.keys(a), ...Object.keys(b)]);
  const salida = {};
  for (const k of claves) salida[k] = Math.max(a[k] ?? 0, b[k] ?? 0);
  return salida; // conmutativa, asociativa e idempotente por construccion
}

// Basada en operaciones: se difunde el efecto y debe conmutar
function aplicarIncremento(estado, op) {
  return { ...estado, [op.replica]: (estado[op.replica] ?? 0) + op.cantidad };
}
