const devolucion = setup({
  types: {} as {
    context: { pedidoId: string; motivo: string | null; intentosReembolso: number }
    events:
      | { type: 'SOLICITAR'; motivo: string }
      | { type: 'CANCELAR' }
      | { type: 'APROBAR' }
      | { type: 'RECHAZAR'; causa: string }
      | { type: 'PAQUETE_RECIBIDO' }
      | { type: 'PLAZO_VENCIDO' }
  },
}).createMachine({
  id: 'devolucion',
  initial: 'elegible',
  context: { pedidoId: '', motivo: null, intentosReembolso: 0 },
  states: {
    elegible: {
      on: {
        SOLICITAR: { target: 'solicitada', actions: 'guardarMotivo' },
        PLAZO_VENCIDO: 'fuera_de_plazo',
      },
    },
    solicitada: {
      on: { CANCELAR: 'cancelada', PAQUETE_RECIBIDO: 'en_revision' },
    },
    en_revision: {
      on: { APROBAR: 'reembolsando', RECHAZAR: 'rechazada' },
    },
    reembolsando: {
      invoke: { src: 'reembolsar', onDone: 'reembolsada', onError: 'reembolso_fallido' },
    },
    reembolsada: { type: 'final' },
    rechazada: { type: 'final' },
    cancelada: { type: 'final' },
    fuera_de_plazo: { type: 'final' },
    reembolso_fallido: { on: { APROBAR: 'reembolsando' } },
  },
  output: ({ context }) => ({ pedidoId: context.pedidoId }),
})
