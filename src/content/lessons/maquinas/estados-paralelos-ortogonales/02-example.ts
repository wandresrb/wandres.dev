import { createMachine } from 'xstate'

const formato = createMachine({
  id: 'formato',
  type: 'parallel', // todas las regiones activas a la vez, sin initial
  states: {
    negrita: {
      initial: 'off',
      states: {
        off: { on: { TOGGLE_NEGRITA: 'on' } },
        on: { on: { TOGGLE_NEGRITA: 'off' } },
      },
    },
    cursiva: {
      initial: 'off',
      states: {
        off: { on: { TOGGLE_CURSIVA: 'on' } },
        on: { on: { TOGGLE_CURSIVA: 'off' } },
      },
    },
    subrayado: {
      initial: 'off',
      states: {
        off: { on: { TOGGLE_SUBRAYADO: 'on' } },
        on: { on: { TOGGLE_SUBRAYADO: 'off' } },
      },
    },
  },
})
