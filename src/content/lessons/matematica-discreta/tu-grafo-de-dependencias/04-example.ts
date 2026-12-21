type Grafo = Map<string, string[]>

const invertir = (g: Grafo): Grafo => {
  const r: Grafo = new Map()
  for (const [a, bs] of g) for (const b of bs) r.set(b, [...(r.get(b) ?? []), a])
  return r
}
