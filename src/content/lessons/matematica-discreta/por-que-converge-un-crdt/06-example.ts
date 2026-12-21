const une = (a: ORSet, b: ORSet): ORSet => ({
  puestos: porClave(union)(a.puestos, b.puestos),
  quitados: union(a.quitados, b.quitados),
})

const tiene = (s: ORSet, x: string): boolean =>
  [...(s.puestos.get(x) ?? [])].some(t => !s.quitados.has(t))
