const LIMPIO = 0, REVISAR = 1, SUCIO = 2

// FASE PUSH: al escribir solo se marca, no se calcula
function escribir(senal, valor) {
  senal.valor = valor
  senal.version++
  for (const dep of senal.dependientes) marcar(dep, SUCIO)
}
function marcar(nodo, estado) {
  if (nodo.estado >= estado) return                 // ya marcado igual o peor: corta
  nodo.estado = estado
  for (const dep of nodo.dependientes) marcar(dep, REVISAR)  // transitivos: quizas
}

// FASE PULL: al leer se validan las dependencias primero
function leer(nodo) {
  if (nodo.estado === REVISAR) {
    for (const fuente of nodo.fuentes) {
      leer(fuente)                                  // arrastre recursivo
      if (fuente.version !== nodo.versionVista.get(fuente)) nodo.estado = SUCIO
    }
  }
  if (nodo.estado === SUCIO) {
    const nuevo = nodo.calcular()                   // sus fuentes ya son finales: sin glitch
    nodo.cambio = nuevo !== nodo.valor              // corte por igualdad
    nodo.valor = nuevo
  }
  nodo.estado = LIMPIO
  return nodo.valor
}
