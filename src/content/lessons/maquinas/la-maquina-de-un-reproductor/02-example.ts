import { setup, assign } from 'xstate'

export const reproductor = setup({
  types: {
    context: {} as { src: string; posicion: number; error: string | null },
    events: {} as
      | { type: 'CARGAR'; src: string }
      | { type: 'PUEDE_REPRODUCIR' }
      | { type: 'REPRODUCIR' }
      | { type: 'PAUSAR' }
      | { type: 'ESPERANDO_DATOS' }
      | { type: 'DATOS_SUFICIENTES' }
      | { type: 'FIN' }
      | { type: 'FALLO'; motivo: string }
      | { type: 'REINTENTAR' },
  },
}).createMachine({
  id: 'reproductor',
  initial: 'inactivo',
  context: { src: '', posicion: 0, error: null },
  on: {
    FALLO: {
      target: '.error',
      actions: assign({ error: ({ event }) => event.motivo }),
    },
  },
  states: {
    inactivo: {
      on: {
        CARGAR: { target: 'cargando', actions: assign({ src: ({ event }) => event.src }) },
      },
    },
    cargando: {
      on: { PUEDE_REPRODUCIR: 'pausado' },
    },
    pausado: {
      on: { REPRODUCIR: 'reproduciendo', CARGAR: 'cargando' },
    },
    reproduciendo: {
      on: { PAUSAR: 'pausado', ESPERANDO_DATOS: 'buffering', FIN: 'terminado' },
    },
    buffering: {
      on: { DATOS_SUFICIENTES: 'reproduciendo', PAUSAR: 'pausado' },
    },
    terminado: {
      on: {
        REPRODUCIR: { target: 'reproduciendo', actions: assign({ posicion: 0 }) },
        CARGAR: 'cargando',
      },
    },
    error: {
      on: { REINTENTAR: 'cargando' },
    },
  },
})
