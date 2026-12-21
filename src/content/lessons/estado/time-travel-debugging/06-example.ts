// Un punto de apoyo cada k acciones vuelve constante el coste del salto
const K = 25

function estadoEnRapido<S>(
  apoyos: Map<number, S>, reductor: (s: S, a: Accion) => S, log: Accion[], n: number, inicial: S
): S {
  const base = Math.floor(n / K) * K
  const desde = apoyos.get(base) ?? inicial
  return log.slice(base, n).reduce(reductor, desde)
}
