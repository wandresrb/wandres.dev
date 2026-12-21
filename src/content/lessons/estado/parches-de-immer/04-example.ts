type Entrada = { parches: unknown[]; inversos: unknown[] }
type Pila = { hechas: Entrada[]; deshechas: Entrada[] }

function aplicarCambio<S>(s: S, pila: Pila, receta: (d: S) => void): [S, Pila] {
  const [siguiente, parches, inversos] = produceWithPatches(s, receta)
  return [siguiente, { hechas: [...pila.hechas, { parches, inversos }], deshechas: [] }]
}

function deshacer<S>(s: S, pila: Pila): [S, Pila] {
  const e = pila.hechas.at(-1)
  if (!e) return [s, pila]
  // los inversos se aplican en orden inverso al que fueron emitidos
  const previo = applyPatches(s, [...e.inversos].reverse() as never)
  return [previo, { hechas: pila.hechas.slice(0, -1), deshechas: [...pila.deshechas, e] }]
}
