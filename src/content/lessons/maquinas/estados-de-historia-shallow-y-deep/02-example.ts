import { createMachine } from 'xstate'

const editor = createMachine({
  id: 'editor',
  initial: 'trabajando',
  states: {
    trabajando: {
      initial: 'redaccion',
      states: {
        redaccion: {
          initial: 'escribiendo',
          states: {
            escribiendo: { on: { PREVISUALIZAR: 'preview' } },
            preview: { on: { EDITAR: 'escribiendo' } },
          },
        },
        terminal: { on: { CERRAR: 'redaccion' } },
        hist: { type: 'history', history: 'deep', target: 'redaccion' },
      },
      on: { TERMINAL: '.terminal', BLOQUEAR: 'bloqueado' },
    },
    bloqueado: {
      on: { DESBLOQUEAR: 'trabajando.hist' },
    },
  },
})
