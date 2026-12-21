function integrar(rep, nodo) {
  let i = rep.lista.indexOf(rep.indice.get(clave(nodo.padre))) + 1;
  while (i < rep.lista.length && comparar(rep.lista[i].id, nodo.id) > 0) i += 1;
  rep.lista.splice(i, 0, nodo);
  rep.indice.set(clave(nodo.id), nodo);
}
