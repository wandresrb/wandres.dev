function propagar(nodo, limites, cadena) {
  if (nodo.isSelfAccepting) {
    limites.add(nodo);          // el nodo es su propio limite
    return false;               // no hace falta recargar
  }
  if (nodo.importers.size === 0) return true;   // sin salida: full reload
  for (const importador of nodo.importers) {
    if (importador.acceptedHmrDeps.has(nodo)) {
      limites.add(importador);  // un importador lo acepta: limite aqui
      continue;
    }
    if (cadena.has(importador)) return true;    // ciclo: full reload
    if (propagar(importador, limites, cadena.add(importador))) return true;
  }
  return false;
}
