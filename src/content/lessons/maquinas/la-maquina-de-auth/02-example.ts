import { setup, assign, fromPromise } from 'xstate'

type Sesion = { usuario: { id: string; nombre: string }; expiraEn: number }
type Credenciales = { correo: string; clave: string }

export const auth = setup({
  types: {
    context: {} as { sesion: Sesion | null; error: string | null; destino: string | null },
    events: {} as
      | { type: 'ENTRAR'; correo: string; clave: string }
      | { type: 'SALIR' }
      | { type: 'RENOVAR' },
  },
  actors: {
    restaurar: fromPromise(({ signal }): Promise<Sesion | null> => api.sesionActual(signal)),
    iniciar: fromPromise(({ input }: { input: Credenciales }) => api.entrar(input)),
    renovar: fromPromise(({ signal }): Promise<Sesion> => api.refrescar(signal)),
  },
  guards: {
    haySesion: ({ event }: any) => event.output !== null,
  },
  delays: {
    ANTES_DE_CADUCAR: ({ context }) =>
      Math.max(5_000, (context.sesion?.expiraEn ?? 0) - Date.now() - 60_000),
  },
}).createMachine({
  id: 'auth',
  initial: 'comprobando',
  context: { sesion: null, error: null, destino: null },
  states: {
    comprobando: {
      invoke: {
        src: 'restaurar',
        onDone: [
          { target: 'autenticado', guard: 'haySesion', actions: assign({ sesion: ({ event }) => event.output }) },
          { target: 'anonimo' },
        ],
        onError: 'anonimo',
      },
    },
    anonimo: {
      on: { ENTRAR: 'autenticando' },
    },
    autenticando: {
      entry: assign({ error: null }),
      invoke: {
        src: 'iniciar',
        input: ({ event }: any) => ({ correo: event.correo, clave: event.clave }),
        onDone: { target: 'autenticado', actions: assign({ sesion: ({ event }) => event.output }) },
        onError: { target: 'anonimo', actions: assign({ error: ({ event }) => String(event.error) }) },
      },
    },
    autenticado: {
      after: { ANTES_DE_CADUCAR: 'refrescando' },
      on: { SALIR: 'anonimo', RENOVAR: 'refrescando' },
    },
    refrescando: {
      invoke: {
        src: 'renovar',
        onDone: { target: 'autenticado', actions: assign({ sesion: ({ event }) => event.output }) },
        onError: 'expirado',
      },
      on: { SALIR: 'anonimo' },
    },
    expirado: {
      entry: assign({ sesion: null, error: 'sesion caducada' }),
      on: { ENTRAR: 'autenticando' },
    },
  },
})
