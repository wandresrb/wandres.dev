type EstadoN = string
type NFA = {
  delta: (q: EstadoN, s: string) => EstadoN[]
  epsilon: (q: EstadoN) => EstadoN[]
  inicial: EstadoN
  finales: ReadonlySet<EstadoN>
}

// clausura epsilon: punto fijo de seguir aristas que no consumen simbolo
function clausura(n: NFA, conjunto: EstadoN[]): EstadoN[] {
  const vistos = new Set(conjunto)
  const pila = [...conjunto]
  while (pila.length) {
    const q = pila.pop() as EstadoN
    for (const r of n.epsilon(q)) if (!vistos.has(r)) { vistos.add(r); pila.push(r) }
  }
  return [...vistos].sort()
}

// un paso del DFA: el subconjunto sucesor de un subconjunto
const paso = (n: NFA, s: EstadoN[], sim: string): EstadoN[] =>
  clausura(n, [...new Set(s.flatMap((q) => n.delta(q, sim)))])
