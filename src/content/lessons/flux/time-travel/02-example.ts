// El estado de cualquier instante es un pliegue del historial. Sin magia.
function estadoEn(indice: number): Estado {
  return historial
    .slice(0, indice)
    .reduce((acc, accion) => reducer(acc, accion), estadoInicial)
}
