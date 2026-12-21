// filtro por version: enteros primero, valores solo si hace falta
function leer(nodo: Nodo): unknown {
  if (nodo.versionVista === fuenteMaxVersion(nodo)) return nodo.valor  // corte barato
  const nuevo = nodo.calcular()
  nodo.versionVista = fuenteMaxVersion(nodo)
  if (Object.is(nuevo, nodo.valor)) return nodo.valor   // corte por igualdad
  nodo.valor = nuevo
  nodo.version++                                        // propaga hacia adelante
  return nuevo
}
