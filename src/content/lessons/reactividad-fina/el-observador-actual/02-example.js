let Observador = null;   // la computacion en ejecucion, o null

function conObservador(nodo, fn) {
  const anterior = Observador;   // 1. guardar
  Observador = nodo;             // 2. asignar
  try {
    return fn();                 // 3. ejecutar
  } finally {
    Observador = anterior;       // 4. restaurar, pase lo que pase
  }
}
