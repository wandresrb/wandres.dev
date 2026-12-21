type Bip = Map<string, string[]> // de cada vertice de L a sus vecinos de R

function aumentar(g: Bip, u: string, pareja: Map<string, string>, visto: Set<string>): boolean {
  for (const v of g.get(u) ?? []) {
    if (visto.has(v)) continue
    visto.add(v)
    const w = pareja.get(v)
    if (w === undefined || aumentar(g, w, pareja, visto)) {
      pareja.set(v, u)
      return true
    }
  }
  return false
}
