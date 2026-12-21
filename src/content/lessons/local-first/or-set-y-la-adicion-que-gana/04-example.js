function mezclar(a, b) {
  const altas = new Map();
  for (const [e, etiquetas] of [...a.altas, ...b.altas]) {
    altas.set(e, new Set([...(altas.get(e) ?? []), ...etiquetas]));   // unir, nunca reemplazar
  }
  return {
    replica: a.replica,
    reloj: Math.max(a.reloj, b.reloj),
    altas,
    muertas: new Set([...a.muertas, ...b.muertas]),
  };
}
