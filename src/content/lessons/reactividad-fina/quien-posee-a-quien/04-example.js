function ejecutar(nodo) {
  limpiar(nodo);                    // destruir lo que creo la pasada anterior
  desatar(nodo);                    // destruir las aristas de la pasada anterior
  const obsAnterior = Observador, duennoAnterior = Duenno;
  Observador = nodo;                // lo que lea, lo lee este nodo
  Duenno = nodo;                    // lo que cree, lo posee este nodo
  try {
    nodo.valor = nodo.fn(nodo.valor);
  } finally {
    Observador = obsAnterior;
    Duenno = duennoAnterior;
    nodo.estado = LIMPIO;
  }
}
