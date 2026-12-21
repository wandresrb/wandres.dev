// Proyeccion y filtro: el delta se transforma pieza a pieza
const deltaSalida = deltaEntrada
  .filter((fila) => fila.despues && cumple(fila.despues))
  .map(proyectar);

// Union de dos entradas: los deltas simplemente se concatenan
const deltaUnion = deltaIzquierda.concat(deltaDerecha);
