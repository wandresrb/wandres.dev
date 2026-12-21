import { createMachine } from 'xstate'

const alternador = createMachine({
  id: 'alternador',
  initial: 'inactivo',
  states: {
    inactivo: {
      on: { ALTERNAR: 'activo' },
    },
    activo: {
      on: { ALTERNAR: 'inactivo' },
    },
  },
})
