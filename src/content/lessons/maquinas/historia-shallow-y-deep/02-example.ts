import { createMachine } from 'xstate'

const app = createMachine({
  id: 'app',
  initial: 'trabajando',
  states: {
    trabajando: {
      initial: 'editor',
      states: {
        editor: {
          initial: 'escribiendo',
          states: {
            escribiendo: { on: { VISTA_PREVIA: 'previsualizando' } },
            previsualizando: { on: { EDITAR: 'escribiendo' } },
          },
        },
        terminal: { on: { CERRAR: 'editor' } },
      },
      on: { ABRIR_TERMINAL: '.terminal', BLOQUEAR: 'bloqueado' },
    },
    bloqueado: {
      on: { DESBLOQUEAR: 'trabajando' }, // reentra por el inicial: olvida donde estabas
    },
  },
})
