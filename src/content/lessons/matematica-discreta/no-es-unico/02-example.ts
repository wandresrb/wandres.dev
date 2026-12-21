type Grafo = Map<string, string[]>

function canonico(g: Grafo, antes: (a: string, b: string) => number): string[] {
  const grado = new Map<string, number>([...g.keys()].map((u) => [u, 0]))
  for (const vs of g.values()) for (const v of vs) grado.set(v, grado.get(v)! + 1)

  const libres = [...grado].filter(([, d]) => d === 0).map(([u]) => u)
  const orden: string[] = []
  while (libres.length) {
    const u = libres.sort(antes).shift()! // un monticulo lo haria en log n
    orden.push(u)
    for (const v of g.get(u) ?? []) {
      grado.set(v, grado.get(v)! - 1)
      if (grado.get(v) === 0) libres.push(v)
    }
  }
  if (orden.length !== grado.size) throw new Error('hay un ciclo')
  return orden
}
