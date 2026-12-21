import { setup, assign } from 'xstate'

export const reproductor = setup({
  types: {
    context: {} as { volumen: number; volumenPrevio: number; pista: string | null },
    events: {} as
      | { type: 'CARGAR' } | { type: 'PUEDE_REPRODUCIR' } | { type: 'REPRODUCIR' }
      | { type: 'PAUSAR' } | { type: 'FIN' } | { type: 'SILENCIAR' }
      | { type: 'RESTAURAR_SONIDO' } | { type: 'AJUSTAR_VOLUMEN'; valor: number }
      | { type: 'MOSTRAR_SUBTITULOS'; pista: string } | { type: 'OCULTAR_SUBTITULOS' }
      | { type: 'PANTALLA_COMPLETA' } | { type: 'VENTANA_FLOTANTE' } | { type: 'PRESENTACION_NORMAL' },
  },
}).createMachine({
  id: 'reproductor',
  type: 'parallel',
  context: { volumen: 0.8, volumenPrevio: 0.8, pista: null },
  states: {
    transporte: {
      initial: 'inactivo',
      states: {
        inactivo: { on: { CARGAR: 'cargando' } },
        cargando: { on: { PUEDE_REPRODUCIR: 'pausado' } },
        pausado: { on: { REPRODUCIR: 'reproduciendo' } },
        reproduciendo: { on: { PAUSAR: 'pausado', FIN: 'terminado' } },
        terminado: { on: { REPRODUCIR: 'reproduciendo' } },
      },
    },
    sonido: {
      initial: 'audible',
      states: {
        audible: {
          on: {
            AJUSTAR_VOLUMEN: { actions: assign({ volumen: ({ event }) => event.valor }) },
            SILENCIAR: { target: 'silenciado', actions: assign({ volumenPrevio: ({ context }) => context.volumen, volumen: 0 }) },
          },
        },
        silenciado: {
          on: {
            RESTAURAR_SONIDO: { target: 'audible', actions: assign({ volumen: ({ context }) => context.volumenPrevio }) },
            AJUSTAR_VOLUMEN: { target: 'audible', actions: assign({ volumen: ({ event }) => event.valor }) },
          },
        },
      },
    },
    subtitulos: {
      initial: 'ocultos',
      states: {
        ocultos: {
          on: {
            MOSTRAR_SUBTITULOS: { target: 'visibles', actions: assign({ pista: ({ event }) => event.pista }) },
          },
        },
        visibles: { on: { OCULTAR_SUBTITULOS: 'ocultos' } },
      },
    },
    presentacion: {
      initial: 'normal',
      states: {
        normal: { on: { PANTALLA_COMPLETA: 'completa', VENTANA_FLOTANTE: 'flotante' } },
        completa: { on: { PRESENTACION_NORMAL: 'normal', VENTANA_FLOTANTE: 'flotante' } },
        flotante: { on: { PRESENTACION_NORMAL: 'normal', PANTALLA_COMPLETA: 'completa' } },
      },
    },
  },
})
