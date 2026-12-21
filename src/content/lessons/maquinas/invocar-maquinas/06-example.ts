import { sendTo, assign } from 'xstate'

pagando: {
  invoke: {
    id: 'pago',
    src: 'pago',
    input: ({ context }) => ({ total: context.total, moneda: context.moneda }),
    onSnapshot: {
      actions: assign({
        estadoPago: ({ event }) => event.snapshot.value,
      }),
    },
    onDone: 'confirmado',
  },
  on: {
    CANCELAR_PAGO: { actions: sendTo('pago', { type: 'CANCELAR' }) },
  },
}
