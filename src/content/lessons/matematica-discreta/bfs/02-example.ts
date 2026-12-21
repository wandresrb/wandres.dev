type Grafo = Map<string, string[]>

function bfs(g: Grafo, s: string) {
  const dist = new Map<string, number>([[s, 0]])
  const padre = new Map<string, string | null>([[s, null]])
  const orden = [s]
  for (let i = 0; i < orden.length; i++) {
    const u = orden[i]
    for (const w of g.get(u) ?? []) {
      if (dist.has(w)) continue
      dist.set(w, dist.get(u)! + 1)
      padre.set(w, u)
      orden.push(w)
    }
  }
  return { dist, padre, orden }
}
