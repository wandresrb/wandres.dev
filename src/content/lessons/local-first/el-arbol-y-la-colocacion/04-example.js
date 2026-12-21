// Regla de colocacion de Fugue. Dos casos, ninguno mas.
function colocar(arbol, indice, valor, id) {
  const izq = arbol.nodoEnIndice(indice - 1) ?? arbol.raiz;
  const der = arbol.siguienteEnRecorridoConLapidas(izq);

  if (!arbol.tieneHijosDerechos(izq)) {
    // caso 1: nadie ha colgado nada a la derecha de izq todavia
    return { id, valor, padre: izq.id, lado: "derecha" };
  }
  // caso 2: izq ya tiene descendencia derecha, asi que colgamos
  // por la izquierda del que venia justo despues
  return { id, valor, padre: der.id, lado: "izquierda" };
}
