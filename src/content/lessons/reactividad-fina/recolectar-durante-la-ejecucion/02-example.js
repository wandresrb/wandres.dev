function ejecutar(nodo) {
  desatar(nodo);                     // 1. borrar todas las aristas de la pasada anterior
  const anterior = Observador;
  Observador = nodo;                 // 2. abrir el ambito de recoleccion
  try {
    nodo.valor = nodo.fn();          // 3. ejecutar: cada lectura teje una arista
  } finally {
    Observador = anterior;           // 4. cerrar el ambito
    nodo.estado = LIMPIO;
  }
}
