// Kahn: emite primero los nodos sin dependencias pendientes
function topo(grafo) {
  const grado = new Map()
  for (const n of grafo) grado.set(n, n.fuentes.length)   // aristas de entrada
  const listos = grafo.filter((n) => grado.get(n) === 0)  // las fuentes
  const orden = []
  while (listos.length) {
    const n = listos.pop()
    orden.push(n)
    for (const d of n.dependientes) {
      grado.set(d, grado.get(d) - 1)          // una dependencia menos pendiente
      if (grado.get(d) === 0) listos.push(d)  // ya puede emitirse
    }
  }
  if (orden.length !== grafo.length) throw new Error("ciclo detectado")
  return orden
}
