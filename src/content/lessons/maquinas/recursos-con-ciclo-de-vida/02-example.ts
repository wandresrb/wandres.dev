import { setup, fromCallback, assign } from 'xstate'

type Hecho =
  | { type: 'ADQUIRIDO' }
  | { type: 'DENEGADO'; motivo: string }
  | { type: 'DEGRADADO'; motivo: string }
  | { type: 'RECUPERADO' }
  | { type: 'PERDIDO'; motivo: string }
  | { type: 'COMPLETADO' }

export const recurso = setup({
  types: {
    context: {} as { motivo: string | null; degradaciones: number },
    events: {} as Hecho | { type: 'PEDIR' } | { type: 'USAR' } | { type: 'SUSPENDER' } | { type: 'LIBERAR' },
  },
  actors: { fuente: fromCallback(() => () => {}) },
}).createMachine({
  id: 'recurso',
  initial: 'sin_adquirir',
  context: { motivo: null, degradaciones: 0 },
  states: {
    sin_adquirir: { on: { PEDIR: 'adquiriendo' } },
    adquiriendo: {
      invoke: { id: 'fuente', src: 'fuente' },
      on: {
        ADQUIRIDO: 'listo',
        DENEGADO: { target: 'liberado', actions: assign({ motivo: ({ event }) => event.motivo }) },
      },
    },
    listo: {
      invoke: { id: 'fuente', src: 'fuente' },
      on: { USAR: 'activo', LIBERAR: 'liberado' },
    },
    activo: {
      invoke: { id: 'fuente', src: 'fuente' },
      on: {
        SUSPENDER: 'listo',
        COMPLETADO: 'liberado',
        LIBERAR: 'liberado',
        DEGRADADO: {
          target: 'degradado',
          actions: assign({
            motivo: ({ event }) => event.motivo,
            degradaciones: ({ context }) => context.degradaciones + 1,
          }),
        },
        PERDIDO: { target: 'adquiriendo', actions: assign({ motivo: ({ event }) => event.motivo }) },
      },
    },
    degradado: {
      invoke: { id: 'fuente', src: 'fuente' },
      on: { RECUPERADO: 'activo', PERDIDO: 'adquiriendo', LIBERAR: 'liberado' },
    },
    liberado: { on: { PEDIR: 'adquiriendo' } },
  },
})
