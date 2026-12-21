import { createMachine } from 'xstate'

const checkout = createMachine({
  id: 'checkout',
  initial: 'carrito',
  context: { total: 0, referencia: '' },
  states: {
    carrito: { on: { PAGAR: 'cobrando' } },
    cobrando: {
      on: { COBRADO: 'exito', RECHAZADO: 'rechazo' },
    },
    exito: {
      type: 'final',
      output: ({ context }) => ({ ok: true, referencia: context.referencia }),
    },
    rechazo: {
      type: 'final',
      output: { ok: false, motivo: 'rechazado por el emisor' },
    },
  },
  output: ({ context }) => ({ referencia: context.referencia }),
})
