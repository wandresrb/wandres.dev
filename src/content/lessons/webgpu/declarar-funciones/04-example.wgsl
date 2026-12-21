const PILA_MAX : u32 = 32u;

fn recorrerArbol(raiz : u32, objetivo : vec3f) -> u32 {
  var pila : array<u32, PILA_MAX>;
  var cima : u32 = 0u;
  pila[0] = raiz;
  cima = 1u;

  var mejor : u32 = 0xffffffffu;

  while (cima > 0u) {
    cima = cima - 1u;
    let nodo = pila[cima];

    if (!intersecta(nodo, objetivo)) { continue; }

    if (esHoja(nodo)) {
      mejor = min(mejor, nodo);
    } else if (cima + 2u <= PILA_MAX) {
      pila[cima] = hijoIzquierdo(nodo);      cima = cima + 1u;
      pila[cima] = hijoDerecho(nodo);        cima = cima + 1u;
    }
  }
  return mejor;
}
