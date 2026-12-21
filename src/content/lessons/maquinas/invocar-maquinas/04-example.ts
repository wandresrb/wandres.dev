import { setup, assign } from 'xstate'

export const maquinaPago = setup({
  types: {
    input: {} as { total: number; moneda: string },
    context: {} as { total: number; moneda: string; idTransaccion: string | null },
  },
}).createMachine({
  id: 'pago',
  context: ({ input }) => ({ ...input, idTransaccion: null }),
  initial: 'autorizando',
  states: {
    autorizando: {
      on: {
        AUTORIZADO: {
          target: 'capturado',
          actions: assign({ idTransaccion: ({ event }) => event.id }),
        },
        DENEGADO: 'fallido',
      },
    },
    capturado: { type: 'final' },
    fallido: { type: 'final' },
  },
  output: ({ context }) => ({ idTransaccion: context.idTransaccion }),
})
