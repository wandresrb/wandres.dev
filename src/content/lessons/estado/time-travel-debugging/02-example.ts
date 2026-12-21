type Accion = { type: string; payload?: unknown }

// El estado en el instante n es un pliegue sobre el prefijo de longitud n
function estadoEn<S>(inicial: S, reductor: (s: S, a: Accion) => S, log: Accion[], n: number): S {
  return log.slice(0, n).reduce(reductor, inicial)
}

// Saltar al instante 7 no deshace nada: recalcula desde el principio
const enSiete = estadoEn(inicial, reductor, log, 7)
