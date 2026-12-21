// Es p descendiente de c, o el propio c. Si lo es, mover c bajo p cierra un ciclo.
function esDescendiente(padre, p, c) {
  let actual = p;
  const vistos = new Set();
  while (actual !== undefined) {
    if (actual === c) return true;
    if (vistos.has(actual)) return true; // el estado ya venia roto
    vistos.add(actual);
    actual = padre.get(actual);
  }
  return false;
}

const esSeguro = (padre, c, p) => !esDescendiente(padre, p, c);
