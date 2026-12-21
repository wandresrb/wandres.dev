function esArbol(n: number, aristas: [number, number][]): boolean {
  if (aristas.length !== n - 1) return false
  const vecinos: number[][] = Array.from({ length: n }, () => [])
  for (const [u, v] of aristas) {
    vecinos[u].push(v)
    vecinos[v].push(u)
  }
  const visto = new Set([0])
  const pila = [0]
  while (pila.length) {
    for (const w of vecinos[pila.pop()!]) {
      if (!visto.has(w)) {
        visto.add(w)
        pila.push(w)
      }
    }
  }
  return visto.size === n
}
