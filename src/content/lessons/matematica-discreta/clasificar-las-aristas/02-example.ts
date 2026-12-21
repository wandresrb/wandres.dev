type Grafo = Map<string, string[]>

function buscarCiclo(g: Grafo): string[] | null {
  const color = new Map<string, 'gris' | 'negro'>()
  const pila: string[] = []
  const visitar = (u: string): string[] | null => {
    color.set(u, 'gris')
    pila.push(u)
    for (const w of g.get(u) ?? []) {
      if (color.get(w) === 'gris') return pila.slice(pila.indexOf(w)).concat(w)
      if (!color.has(w)) { const c = visitar(w); if (c) return c }
    }
    pila.pop()
    color.set(u, 'negro')
    return null
  }
  for (const u of g.keys()) if (!color.has(u)) { const c = visitar(u); if (c) return c }
  return null
}
