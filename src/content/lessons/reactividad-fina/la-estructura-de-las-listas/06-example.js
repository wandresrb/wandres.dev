function desatar(nodo) {
  while (nodo.fuentes && nodo.fuentes.length) {
    const fuente = nodo.fuentes.pop();
    const indice = nodo.fuenteSlots.pop();          // donde estaba yo
    const obs = fuente.observadores;
    const ultimo = obs.pop();
    const huecoUltimo = fuente.observadorSlots.pop();
    if (indice < obs.length) {                       // si no era yo el ultimo
      obs[indice] = ultimo;                          // muevo el ultimo a mi hueco
      fuente.observadorSlots[indice] = huecoUltimo;
      ultimo.fuenteSlots[huecoUltimo] = indice;      // y reparo su indice cruzado
    }
  }
}
