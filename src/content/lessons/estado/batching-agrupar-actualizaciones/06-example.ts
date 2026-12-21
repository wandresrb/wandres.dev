function drenarSeguro(): void {
  let vueltas = 0
  while (pendientes.size > 0) {
    if (++vueltas > 100) throw new Error("ciclo de efectos no convergente")
    const lote = ordenarPorAltura(pendientes)
    pendientes.clear()
    for (const n of lote) n.recalcular()
  }
  correrEfectos()
}
