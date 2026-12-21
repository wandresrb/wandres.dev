export async function aplicar(procesoId: string, evento: EventoConId) {
  return db.$transaction(async (tx) => {
    const yaVisto = await tx.eventoAplicado.findUnique({
      where: { procesoId_eventoId: { procesoId, eventoId: evento.id } },
    })
    if (yaVisto) return { repetido: true }

    const fila = await tx.proceso.findUniqueOrThrow({ where: { id: procesoId } })
    const actor = createActor(pedido, { snapshot: pedido.resolveState(fila.snapshot) })
    actor.start()
    actor.send(evento)
    const siguiente = actor.getPersistedSnapshot()
    actor.stop()

    await tx.eventoAplicado.create({ data: { procesoId, eventoId: evento.id } })
    await tx.proceso.update({ where: { id: procesoId, revision: fila.revision }, data: { snapshot: siguiente, revision: fila.revision + 1 } })
    return { repetido: false }
  })
}
