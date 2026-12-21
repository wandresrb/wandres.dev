let RelojGlobal = 0;

function escribir(fuente, valor) {
  if (fuente.iguales(fuente.valor, valor)) return;
  fuente.valor = valor;
  fuente.version = ++RelojGlobal;
}

function algunaFuenteCambio(nodo) {
  for (let i = 0; i < nodo.fuentes.length; i++) {
    if (nodo.fuentes[i].version !== nodo.versionesVistas[i]) return true;
  }
  return false;
}
