import { setup } from 'xstate'
import { maquinaPago } from './pago'

const maquinaCheckout = setup({
  actors: { pago: maquinaPago },
}).createMachine({
  id: 'checkout',
  initial: 'pagando',
  states: {
    pagando: {
      invoke: {
        id: 'pago',
        src: 'pago',
        input: ({ context }) => ({ total: context.total, moneda: context.moneda }),
        onDone: { target: 'confirmado', actions: 'guardarRecibo' },
        onError: 'rechazado',
      },
    },
    confirmado: { type: 'final' },
    rechazado: {},
  },
})
