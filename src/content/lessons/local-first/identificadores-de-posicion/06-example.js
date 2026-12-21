// La lista replicada como conjunto de pares mas una lectura ordenada
function fusionar(a, b) {
  const salida = new Map(a);
  for (const [id, valor] of b) salida.set(id, valor);
  return salida; // union: conmutativa, asociativa e idempotente
}

function leer(mapa) {
  return [...mapa.entries()]
    .sort((x, y) => (x[0] < y[0] ? -1 : 1))
    .filter(([, v]) => v !== null) // los borrados dejan lapida
    .map(([, v]) => v);
}
