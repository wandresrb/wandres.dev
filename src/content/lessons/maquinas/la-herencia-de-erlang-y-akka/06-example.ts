import { setup, assign, fromPromise } from 'xstate'

export const supervisado = setup({
  types: {
    context: {} as { reinicios: number },
    events: {} as { type: 'ARRANCAR' } | { type: 'RENDIRSE' },
  },
  actors: {
    trabajo: fromPromise(async () => {
      throw new Error('invariante rota')
    }),
  },
  guards: {
    quedaMargen: ({ context }) => context.reinicios < 3,
  },
  delays: {
    ESPERA: ({ context }) => 2 ** context.reinicios * 250,
  },
}).createMachine({
  initial: 'inactivo',
  context: { reinicios: 0 },
  states: {
    inactivo: { on: { ARRANCAR: 'corriendo' } },
    corriendo: {
      invoke: {
        src: 'trabajo',
        onDone: { target: 'inactivo', actions: assign({ reinicios: 0 }) },
        onError: [
          { target: 'enfriando', guard: 'quedaMargen' },
          { target: 'escalado' },
        ],
      },
    },
    enfriando: {
      entry: assign({ reinicios: ({ context }) => context.reinicios + 1 }),
      after: { ESPERA: 'corriendo' },
    },
    escalado: { type: 'final' },
  },
})
