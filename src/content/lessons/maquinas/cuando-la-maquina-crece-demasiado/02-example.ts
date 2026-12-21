import { setup, assign, sendTo, fromPromise } from 'xstate'

const pago = setup({
  types: {
    input: {} as { importe: number; moneda: string },
    output: {} as { referencia: string },
  },
  actors: { cobrar: fromPromise(async () => ({ referencia: 'ref-1' })) },
}).createMachine({
  context: ({ input }) => ({ importe: input.importe, moneda: input.moneda, referencia: '' }),
  initial: 'cobrando',
  states: {
    cobrando: {
      invoke: {
        src: 'cobrar',
        onDone: { target: 'hecho', actions: assign({ referencia: ({ event }) => event.output.referencia }) },
        onError: 'fallido',
      },
    },
    hecho: { type: 'final' },
    fallido: { on: { REINTENTAR: 'cobrando' } },
  },
  output: ({ context }) => ({ referencia: context.referencia }),
})

const compra = setup({
  actors: { pago },
}).createMachine({
  initial: 'carrito',
  context: { total: 0, referencia: '' },
  states: {
    carrito: { on: { PAGAR: 'pagando' } },
    pagando: {
      invoke: {
        src: 'pago',
        input: ({ context }) => ({ importe: context.total, moneda: 'EUR' }),
        onDone: { target: 'confirmado', actions: assign({ referencia: ({ event }) => event.output.referencia }) },
      },
      on: { CANCELAR: { target: 'carrito', actions: sendTo('pago', { type: 'ABORTAR' }) } },
    },
    confirmado: { type: 'final' },
  },
})
