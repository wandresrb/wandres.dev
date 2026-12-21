function alcanzables(g: Map<string, string[]>, inicio: string): Set<string> {
  const vistos = new Set<string>()
  const pila = [inicio]
  while (pila.length > 0) {
    const v = pila.pop()!
    if (vistos.has(v)) continue
    vistos.add(v)
    for (const w of g.get(v) ?? []) pila.push(w)
  }
  return vistos
}
