type Grafo = Map<string, string[]>

function dfs(g: Grafo) {
  const d = new Map<string, number>()
  const f = new Map<string, number>()
  const padre = new Map<string, string | null>()
  let reloj = 0
  const visitar = (u: string) => {
    d.set(u, ++reloj)
    for (const w of g.get(u) ?? []) {
      if (d.has(w)) continue
      padre.set(w, u)
      visitar(w)
    }
    f.set(u, ++reloj)
  }
  for (const u of g.keys()) if (!d.has(u)) { padre.set(u, null); visitar(u) }
  return { d, f, padre }
}
