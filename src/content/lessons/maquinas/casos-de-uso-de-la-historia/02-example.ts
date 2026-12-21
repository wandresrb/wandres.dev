import { createMachine } from 'xstate'

const ajustes = createMachine({
  id: 'ajustes',
  initial: 'panel',
  states: {
    panel: {
      initial: 'perfil',
      states: {
        perfil: { on: { IR_FACTURACION: 'facturacion' } },
        facturacion: {
          initial: 'resumen',
          states: {
            resumen: { on: { VER_HISTORIAL: 'historial' } },
            historial: { on: { VOLVER: 'resumen' } },
          },
          on: { IR_PERFIL: 'perfil' },
        },
        hist: { type: 'history', history: 'deep', target: 'perfil' },
      },
      on: { ABRIR_AYUDA: 'ayuda' },
    },
    ayuda: {
      on: { CERRAR_AYUDA: 'panel.hist' },
    },
  },
})
