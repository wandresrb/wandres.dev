function propagar(fuente) {
  const cola = new ColaPrioridad((n) => n.altura)   // menor altura primero
  for (const dep of fuente.dependientes) cola.insertarUnico(dep)
  while (!cola.vacia()) {
    const n = cola.extraerMin()   // altura minima: sus entradas ya son finales
    const cambio = n.recalcular()
    if (cambio) {
      for (const d of n.dependientes) cola.insertarUnico(d)  // dedupe implicito
    }
  }
}
