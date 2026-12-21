type Celda = Estado | { destino: Estado; cond?: (ctx: Ctx) => boolean }
type Ctx = { intentos: number }

export function crearMaquina(inicial: Estado, ctx: Ctx) {
  let estado = inicial
  const oyentes = new Set<(e: Estado) => void>()
  const entrada: Partial<Record<Estado, (c: Ctx) => void>> = {
    cargando: (c) => { c.intentos += 1 },
  }
  return {
    get estado() { return estado },
    enviar(tipo: Evento['type']) {
      const celda = (tabla as Record<Estado, Record<string, Celda>>)[estado][tipo]
      if (!celda) return estado                                   // evento inaplicable: quieto
      const destino = typeof celda === 'string' ? celda : celda.destino
      if (typeof celda !== 'string' && celda.cond && !celda.cond(ctx)) return estado
      estado = destino
      entrada[estado]?.(ctx)                                      // accion de entrada estilo Moore
      oyentes.forEach((f) => f(estado))
      return estado
    },
    suscribir(f: (e: Estado) => void) { oyentes.add(f); return () => oyentes.delete(f) },
  }
}
