const alcanzables = (g: Grafo, x: string) => {
  const vistos = new Set<string>()
  const pila = [x]
  while (pila.length) {
    for (const w of g.get(pila.pop()!) ?? []) {
      if (!vistos.has(w)) { vistos.add(w); pila.push(w) }
    }
  }
  return vistos
}
