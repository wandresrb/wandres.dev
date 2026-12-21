import { setup } from 'xstate'

const cajero = setup({
  types: {
    context: {} as { saldo: number; bloqueada: boolean },
    events: {} as { type: 'RETIRA'; monto: number },
  },
  guards: {
    hayFondos: ({ context, event }) => context.saldo >= event.monto,   // lee context y evento
  },
}).createMachine({
  context: { saldo: 100, bloqueada: false },
  initial: 'activo',
  states: {
    activo: {
      on: {
        RETIRA: [
          { target: 'entregando', guard: 'hayFondos' },   // candidata 1
          { target: 'rechazado' },                          // candidata 2: fallback
        ],
      },
    },
    entregando: {},
    rechazado: {},
  },
})
