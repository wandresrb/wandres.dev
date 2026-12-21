function hamiltoniano(v: string, visto: Set<string>, ady: Map<string, Set<string>>): string[] | null {
  if (visto.size === ady.size) return [v]
  for (const w of ady.get(v) ?? []) {
    if (visto.has(w)) continue
    visto.add(w)
    const resto = hamiltoniano(w, visto, ady)
    if (resto) return [v, ...resto]
    visto.delete(w)
  }
  return null
}
