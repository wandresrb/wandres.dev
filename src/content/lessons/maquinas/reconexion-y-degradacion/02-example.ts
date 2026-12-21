import { setup, assign, fromCallback } from 'xstate'

const TECHO = 30_000

export const enlace = setup({
  types: {
    context: {} as { intentos: number; pendientes: unknown[]; motivo: string | null },
    events: {} as
      | { type: 'ABIERTO' } | { type: 'CAIDO'; motivo: string } | { type: 'RESTAURADO' }
      | { type: 'RENDIRSE' } | { type: 'REINTENTAR_YA' },
  },
  actors: { socket: fromCallback(() => () => {}) },
  guards: { quedanIntentos: ({ context }) => context.intentos < 8 },
  delays: {
    ESPERA: ({ context }) => {
      const base = Math.min(TECHO, 2 ** context.intentos * 500)
      return Math.round(base / 2 + Math.random() * (base / 2))
    },
  },
}).createMachine({
  id: 'enlace',
  initial: 'conectando',
  context: { intentos: 0, pendientes: [], motivo: null },
  states: {
    conectando: {
      entry: assign({ intentos: ({ context }) => context.intentos + 1 }),
      invoke: { id: 'socket', src: 'socket' },
      on: {
        ABIERTO: 'restaurando',
        CAIDO: [
          { target: 'esperando_reconexion', guard: 'quedanIntentos' },
          { target: 'desconectado' },
        ],
      },
    },
    restaurando: {
      invoke: { id: 'socket', src: 'socket' },
      on: {
        RESTAURADO: { target: 'conectado', actions: assign({ intentos: 0, motivo: null }) },
        CAIDO: 'esperando_reconexion',
      },
    },
    conectado: {
      invoke: { id: 'socket', src: 'socket' },
      on: { CAIDO: { target: 'esperando_reconexion', actions: assign({ motivo: ({ event }) => event.motivo }) } },
    },
    esperando_reconexion: {
      after: { ESPERA: 'conectando' },
      on: { REINTENTAR_YA: 'conectando', RENDIRSE: 'desconectado' },
    },
    desconectado: {
      on: { REINTENTAR_YA: { target: 'conectando', actions: assign({ intentos: 0 }) } },
    },
  },
})
