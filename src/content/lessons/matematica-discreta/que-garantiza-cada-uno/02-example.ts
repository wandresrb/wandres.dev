function picoCola(dist: Map<string, number>) {
  const capa: number[] = []
  for (const k of dist.values()) capa[k] = (capa[k] ?? 0) + 1
  return capa.reduce((max, c, k) => Math.max(max, c + (capa[k + 1] ?? 0)), 0)
}
