type Registro<S> = { hechos: Comando<S>[]; deshechos: Comando<S>[] }

function ejecutar<S>(s: S, r: Registro<S>, c: Comando<S>): [S, Registro<S>] {
  return [c.aplicar(s), { hechos: [...r.hechos, c], deshechos: [] }]
}

function deshacer<S>(s: S, r: Registro<S>): [S, Registro<S>] {
  const c = r.hechos.at(-1)
  if (!c) return [s, r]
  return [c.revertir(s), { hechos: r.hechos.slice(0, -1), deshechos: [...r.deshechos, c] }]
}
