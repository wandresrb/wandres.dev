function limpiar(nodo) {
  for (const hijo of nodo.hijos) desechar(hijo);   // 1. los hijos primero
  nodo.hijos.length = 0;
  for (const fn of nodo.limpiezas) fn();            // 2. luego mis limpiezas
  nodo.limpiezas.length = 0;
}

function desechar(nodo) {
  limpiar(nodo);                                    // 3. contenido destruido
  if (nodo.fuentes) desatar(nodo);                  // 4. fuera del grafo
  nodo.estado = LIMPIO;
}
