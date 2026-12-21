import { createMachine } from 'xstate'

const subida = createMachine({
  id: 'subida',
  initial: 'inactiva',
  states: {
    inactiva: { on: { EMPEZAR: 'subiendo' } },
    subiendo: {
      on: { OK: 'completada', ERROR: 'fallida', CANCELAR: 'cancelada' },
    },
    completada: { type: 'final', entry: 'registrarExito' },
    fallida: { type: 'final', entry: 'registrarFallo' },
    cancelada: { type: 'final' },
  },
})
