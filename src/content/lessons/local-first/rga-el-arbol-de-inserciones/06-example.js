// Integracion: desde el padre, avanzar mientras el sello del vecino sea mayor
function integrar(lista, nodo) {
  let i = indiceDe(lista, nodo.padre) + 1;      // busqueda directa por tabla asociativa
  while (i < lista.length && esDescendienteDe(lista[i], nodo.padre)
         && mayor(lista[i].sello, nodo.sello)) {
    i += 1;                                      // saltar hermanos con sello mayor y su subarbol
  }
  lista.splice(i, 0, nodo);
  return lista;
}

function mayor(a, b) {
  return a.contador !== b.contador ? a.contador > b.contador : a.replica > b.replica;
}
