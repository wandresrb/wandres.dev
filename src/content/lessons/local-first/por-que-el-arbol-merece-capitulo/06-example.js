// Una sola comprobacion cubre las dos invariantes que no salen gratis.
function alcanzaLaRaiz(padre, nodo, raiz = "raiz") {
  const vistos = new Set();
  let actual = nodo;
  while (actual !== undefined && actual !== raiz) {
    if (vistos.has(actual)) return false; // se repitio: hay ciclo
    vistos.add(actual);
    actual = padre.get(actual);
  }
  return actual === raiz;
}

function esArbol(padre, raiz = "raiz") {
  return [...padre.keys()].every((n) => alcanzaLaRaiz(padre, n, raiz));
}
