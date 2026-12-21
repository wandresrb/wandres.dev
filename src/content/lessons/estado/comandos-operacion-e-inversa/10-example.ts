// Event sourcing en miniatura: el estado es un pliegue del log
const estadoActual = log.reduce((s, c) => c.aplicar(s), inicial)

// Y el punto de apoyo periodico que lo hace viable
type Checkpoint<S> = { indice: number; estado: S }
const desdeCheckpoint = <S,>(cp: Checkpoint<S>, log: Comando<S>[]) =>
  log.slice(cp.indice).reduce((s, c) => c.aplicar(s), cp.estado)
