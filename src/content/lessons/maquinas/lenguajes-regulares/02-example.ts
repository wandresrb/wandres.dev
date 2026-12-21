type DFA<E extends string, S extends string> = {
  delta: Record<E, Record<S, E>>
  inicial: E
  finales: ReadonlySet<E>
}

// Producto: el estado es el par, y el criterio de aceptacion elige la operacion.
function producto<A extends string, B extends string, S extends string>(
  m1: DFA<A, S>, m2: DFA<B, S>, simbolos: S[], conjuncion: boolean,
) {
  const paso = (par: [A, B], s: S): [A, B] => [m1.delta[par[0]][s], m2.delta[par[1]][s]]
  const aceptaPar = (par: [A, B]) =>
    conjuncion
      ? m1.finales.has(par[0]) && m2.finales.has(par[1])   // interseccion
      : m1.finales.has(par[0]) || m2.finales.has(par[1])   // union
  return { inicial: [m1.inicial, m2.inicial] as [A, B], paso, acepta: aceptaPar, simbolos }
}
