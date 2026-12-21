// La regla que define el grafo entero, y no hay mas regla que esta
function idDe(nodo) {
  const enlaces = nodo.hijos.map(idDe);        // primero los hijos
  const cuerpo = serializar(nodo.datos, enlaces);
  return hash(cuerpo);                          // el nombre incluye a los hijos
}
