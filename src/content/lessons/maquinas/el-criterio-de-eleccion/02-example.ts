export type EventoPedido = { type: 'PEDIR' } | { type: 'CANCELAR' } | { type: 'REINTENTAR' }
export type FasePedido = 'inactivo' | 'cargando' | 'listo' | 'fallo'

export type Flujo = {
  fase: FasePedido
  enviar: (e: EventoPedido) => void
  puede: (t: EventoPedido['type']) => boolean          // legalidad, sin exponer el motor
}

export function useFlujoPedido(): Flujo {
  const [snapshot, send] = useActor(maquinaPedido)      // unica linea acoplada al motor
  return {
    fase: snapshot.value as FasePedido,
    enviar: send,
    puede: (t) => snapshot.can({ type: t } as EventoPedido),
  }
}
