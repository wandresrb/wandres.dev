function contarNodos(v, vistos = new Set()) {
  if (v === null || typeof v !== "object" || vistos.has(v)) return 0;
  vistos.add(v);
  let n = 1;
  for (const k of Object.keys(v)) n += contarNodos(v[k], vistos);
  return n;
}
