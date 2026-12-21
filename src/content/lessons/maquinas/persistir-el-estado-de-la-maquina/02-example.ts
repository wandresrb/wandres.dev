import { createActor } from 'xstate'
import { pedido } from './pedido.machine'

export async function aplicar(pedidoId: string, evento: EventoPedido) {
  const fila = await db.pedidoProceso.findUnique({ where: { id: pedidoId } })
  const actor = createActor(pedido, {
    snapshot: fila ? pedido.resolveState(fila.snapshot) : undefined,
    input: { id: pedidoId },
  })
  actor.start()
  actor.send(evento)
  const siguiente = actor.getPersistedSnapshot()
  actor.stop()
  await db.pedidoProceso.update({
    where: { id: pedidoId, version: fila.version },
    data: { snapshot: siguiente, version: fila.version + 1 },
  })
}
