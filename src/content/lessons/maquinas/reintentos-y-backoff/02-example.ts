import { setup, assign, fromPromise } from 'xstate'

const MAXIMO = 4

export const lectura = setup({
  types: {
    context: {} as { intentos: number; error: unknown },
    events: {} as { type: 'CARGAR' } | { type: 'CANCELAR' } | { type: 'REINTENTAR' },
  },
  actors: {
    leer: fromPromise(async ({ signal }: { signal: AbortSignal }) => {
      const res = await fetch('/api/informe', { signal })
      if (!res.ok) throw Object.assign(new Error('http'), { status: res.status })
      return res.json()
    }),
  },
  guards: {
    quedanIntentos: ({ context }) => context.intentos < MAXIMO,
  },
  delays: {
    ESPERA: ({ context }) => Math.min(20_000, 2 ** context.intentos * 400),
  },
}).createMachine({
  initial: 'inactivo',
  context: { intentos: 0, error: null },
  states: {
    inactivo: { on: { CARGAR: 'cargando' } },
    cargando: {
      entry: assign({ intentos: ({ context }) => context.intentos + 1 }),
      invoke: {
        src: 'leer',
        onDone: { target: 'exito', actions: assign({ intentos: 0 }) },
        onError: [
          { target: 'esperando', guard: 'quedanIntentos', actions: assign({ error: ({ event }) => event.error }) },
          { target: 'agotado', actions: assign({ error: ({ event }) => event.error }) },
        ],
      },
    },
    esperando: {
      after: { ESPERA: 'cargando' },
      on: { CANCELAR: 'inactivo' },
    },
    exito: { on: { CARGAR: 'cargando' } },
    agotado: { on: { REINTENTAR: { target: 'cargando', actions: assign({ intentos: 0 }) } } },
  },
})
