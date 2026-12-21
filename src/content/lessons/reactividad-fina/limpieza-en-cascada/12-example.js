function limpiar(nodo) {
  for (const hijo of nodo.hijos) desechar(hijo);
  nodo.hijos.length = 0;
  for (const fn of nodo.limpiezas) {
    try { fn(); } catch (e) { console.error('fallo en limpieza', e); }
  }
  nodo.limpiezas.length = 0;
}
