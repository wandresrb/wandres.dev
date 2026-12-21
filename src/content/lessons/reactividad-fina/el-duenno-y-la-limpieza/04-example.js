function limpiar(nodo) {
  for (const h of nodo.hijos) desechar(h);                 // 1. los hijos primero
  nodo.hijos.length = 0;
  for (const fn of nodo.limpiezas) {
    try { fn(); } catch (e) { console.error(e); }          // 2. luego mis limpiezas
  }
  nodo.limpiezas.length = 0;
}

function desechar(nodo) {
  limpiar(nodo);
  if (nodo.fuentes) desatar(nodo);                          // 3. fuera del grafo
  nodo.estado = LIMPIO;
}
