// Esqueleto conceptual del macrostep que ejecuta el actor ante cada evento.
function macrostep(activos: Nodo[], evento: Evento, ctx: Ctx): Snapshot {
  const candidatas = porTipo(activos, evento.type)          // consulta indexada
  const elegida = candidatas.find((t) => t.guards.every((g) => g(ctx, evento)))
  if (!elegida) return sinCambios(activos, ctx)             // el caso mas comun
  const salida = nodosAbandonados(activos, elegida)         // profundidad, no tamano
  const entrada = nodosOcupados(activos, elegida)
  ejecutar(salida.flatMap((n) => n.exit), ctx, evento)
  const ctx2 = aplicarAssigns(elegida.actions, ctx, evento) // objeto nuevo, campos compartidos
  ejecutar(entrada.flatMap((n) => n.entry), ctx2, evento)
  return construirSnapshot(entrada, ctx2)
}
