type Grafo = Map<string, string[]>

function voraz(g: Grafo, orden: string[]) {
  const c = new Map<string, number>()
  for (const v of orden) {
    const ocupados = new Set((g.get(v) ?? []).map((w) => c.get(w)))
    let color = 1
    while (ocupados.has(color)) color++
    c.set(v, color)
  }
  return c
}
