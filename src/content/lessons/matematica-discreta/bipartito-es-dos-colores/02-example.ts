type Grafo = Map<string, string[]>

function bandos(g: Grafo) {
  const lado = new Map<string, number>()
  for (const raiz of g.keys()) {
    if (lado.has(raiz)) continue
    lado.set(raiz, 0)
    const orden = [raiz]
    for (let i = 0; i < orden.length; i++) {
      for (const w of g.get(orden[i]) ?? []) {
        if (lado.has(w)) continue
        lado.set(w, 1 - lado.get(orden[i])!)
        orden.push(w)
      }
    }
  }
  return lado
}
