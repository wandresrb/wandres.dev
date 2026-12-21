import { setup, assign } from 'xstate'

export const panel = setup({
  types: { context: {} as { items: Item[]; error: unknown; obtenidoEn: number } },
}).createMachine({
  type: 'parallel',
  context: { items: [], error: null, obtenidoEn: 0 },
  states: {
    datos: {
      initial: 'vacio',
      states: {
        vacio: {},
        presente: {},
      },
      on: {
        LLEGARON: {
          target: '.presente',
          actions: assign({ items: ({ event }) => event.items, obtenidoEn: () => Date.now() }),
        },
      },
    },
    red: {
      initial: 'ocioso',
      states: {
        ocioso: { on: { PEDIR: 'trabajando' } },
        trabajando: {
          invoke: {
            src: 'leerItems',
            onDone: { target: 'ocioso', actions: 'emitirLlegaron' },
            onError: { target: 'fallando', actions: assign({ error: ({ event }) => event.error }) },
          },
        },
        fallando: { on: { PEDIR: 'trabajando' } },
      },
    },
  },
})
