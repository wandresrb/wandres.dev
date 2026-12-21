const permisos = (r: string, mem = new Map<string, Set<string>>()): Set<string> => {
  const visto = mem.get(r)
  if (visto) return visto
  const out = new Set(propios(r))
  for (const p of padres(r)) for (const x of permisos(p, mem)) out.add(x)
  mem.set(r, out)
  return out
}
