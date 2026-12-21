function porDfs(g: Grafo): string[] {
  const visto = new Set<string>()
  const cierre: string[] = []
  const ir = (u: string) => {
    visto.add(u)
    for (const v of g.get(u) ?? []) if (!visto.has(v)) ir(v)
    cierre.push(u) // se apila al cerrar, no al descubrir
  }
  for (const u of g.keys()) if (!visto.has(u)) ir(u)
  return cierre.reverse()
}
