import { setup, assign } from 'xstate'

const contador = setup({
  types: {
    context: {} as { cuenta: number; historial: number[] },
    events: {} as { type: 'SUMA'; por: number } | { type: 'RESET' },
  },
}).createMachine({
  context: { cuenta: 0, historial: [] },
  on: {
    SUMA: {
      actions: assign(({ context, event }) => ({
        cuenta: context.cuenta + event.por,               // lee el payload del evento
        historial: [...context.historial, context.cuenta], // copia, no muta
      })),
    },
    RESET: { actions: assign({ cuenta: 0, historial: [] }) },
  },
})
