// El delta no es un parche: es un estado minusculo del mismo tipo
function deltaIncrementar(estado, replica, n = 1) {
  return { [replica]: (estado[replica] ?? 0) + n }; // un solo componente
}

const local  = mezclar(estadoActual, deltaIncrementar(estadoActual, "A"));
const remoto = mezclar(estadoDelPar, deltaIncrementar(estadoActual, "A"));
// La misma funcion de mezcla sirve para el fragmento y para el estado entero
