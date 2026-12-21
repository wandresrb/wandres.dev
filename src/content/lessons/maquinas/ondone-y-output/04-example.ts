import { assign, createMachine } from 'xstate'

const tienda = createMachine({
  id: 'tienda',
  initial: 'comprando',
  context: { ultimoPedido: null },
  states: {
    comprando: {
      initial: 'checkout',
      states: {
        checkout: { on: { FIN: 'hecho' } },
        hecho: { type: 'final', output: ({ context }) => context },
      },
      onDone: {
        target: 'resumen',
        actions: assign({ ultimoPedido: ({ event }) => event.output }),
      },
    },
    resumen: {},
  },
})
