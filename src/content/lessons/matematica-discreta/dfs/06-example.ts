function dfsIterativo(g: Grafo) {
  const d = new Map<string, number>()
  const f = new Map<string, number>()
  let reloj = 0
  for (const raiz of g.keys()) {
    if (d.has(raiz)) continue
    const pila: [string, boolean][] = [[raiz, false]]
    while (pila.length) {
      const [u, cerrando] = pila.pop()!
      if (cerrando) { f.set(u, ++reloj); continue }
      if (d.has(u)) continue
      d.set(u, ++reloj)
      pila.push([u, true])
      const vecinos = g.get(u) ?? []
      for (let i = vecinos.length - 1; i >= 0; i--) pila.push([vecinos[i], false])
    }
  }
  return { d, f }
}
