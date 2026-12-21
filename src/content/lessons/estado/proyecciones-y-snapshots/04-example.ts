type Snapshot = { estado: Cuenta; version: number; esquema: number }

const ESQUEMA_ACTUAL = 3

function proyectarDesde(snap: Snapshot | null, eventos: readonly Evento[]) {
  // Un snapshot de un esquema viejo se descarta: es cache, no verdad
  const usable = snap && snap.esquema === ESQUEMA_ACTUAL ? snap : null
  const base = usable ? usable.estado : inicial
  const desde = usable ? usable.version : 0
  return eventos.slice(desde).reduce(aplicar, base)
}
