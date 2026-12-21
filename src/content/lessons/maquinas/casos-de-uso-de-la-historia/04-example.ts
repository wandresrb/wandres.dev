import { createMachine, assign } from 'xstate'

const asistente = createMachine({
  id: 'asistente',
  initial: 'alta',
  context: { datos: {}, plan: null },
  states: {
    alta: {
      initial: 'paso1',
      states: {
        paso1: {
          on: {
            SIGUIENTE: {
              target: 'paso2',
              actions: assign({ datos: ({ event }) => event.datos }),
            },
          },
        },
        paso2: { on: { SIGUIENTE: 'paso3', ATRAS: 'paso1' } },
        paso3: { on: { CONFIRMAR: 'listo', ATRAS: 'paso2' } },
        listo: { type: 'final' },
        hist: { type: 'history', history: 'deep', target: 'paso1' },
      },
      on: { SALIR: 'inicio' },
      onDone: 'confirmado',
    },
    inicio: { on: { RETOMAR: 'alta.hist' } },
    confirmado: { type: 'final' },
  },
})
