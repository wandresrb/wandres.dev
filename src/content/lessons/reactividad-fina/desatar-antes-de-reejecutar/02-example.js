function ejecutar(nodo) {
  desatar(nodo);        // el grafo queda sin aristas entrantes para este nodo
  Observador = nodo;
  try { nodo.valor = nodo.fn(); }   // todo lo tejido aqui es de esta pasada
  finally { Observador = null; }
}

function desatar(nodo) {
  for (const f of nodo.fuentes) f.observadores.delete(nodo);
  nodo.fuentes.clear();
}
