// separar la fase de propagacion de la de salida dentro del propio escenario
function escenarioDetallado(): { prop: number; salida: number } {
  sembrar(50_000)
  const t0 = performance.now()
  for (let i = 0; i < 100; i++) escribirEstado(i)   // solo grafo
  const t1 = performance.now()
  vaciarYPintar()                                    // solo salida
  const t2 = performance.now()
  return { prop: t1 - t0, salida: t2 - t1 }
}
