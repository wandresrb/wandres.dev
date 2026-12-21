// Si cae v, cuantos vertices quedan fuera del mayor trozo que sobrevive.
function danio(ady: number[][], v: number): number {
  const sin = ady.map((l, u) => (u === v ? [] : l.filter((w) => w !== v)))
  const tam = new Map<number, number>()
  componentes(sin).forEach((c, u) => { if (u !== v) tam.set(c, (tam.get(c) ?? 0) + 1) })
  const trozos = [...tam.values()].sort((a, b) => b - a)
  return trozos.slice(1).reduce((s, t) => s + t, 0)
}
