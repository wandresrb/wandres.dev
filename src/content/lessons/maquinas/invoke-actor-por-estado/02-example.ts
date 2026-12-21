import { setup, fromPromise, assign } from 'xstate'

const maquina = setup({
  types: {
    context: {} as { userId: string; usuario: Usuario | null; error: unknown },
    events: {} as { type: 'FETCH'; userId: string } | { type: 'REINTENTAR' },
  },
  actors: {
    cargarUsuario: fromPromise(
      async ({ input }: { input: { userId: string } }) => {
        const res = await fetch(`/api/users/${input.userId}`)
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return (await res.json()) as Usuario
      },
    ),
  },
}).createMachine({
  id: 'perfil',
  initial: 'inactivo',
  context: { userId: '', usuario: null, error: null },
  states: {
    inactivo: {
      on: {
        FETCH: {
          target: 'cargando',
          actions: assign({ userId: ({ event }) => event.userId }),
        },
      },
    },
    cargando: {
      invoke: {
        id: 'cargarUsuario',
        src: 'cargarUsuario',
        input: ({ context }) => ({ userId: context.userId }),
        onDone: {
          target: 'exito',
          actions: assign({ usuario: ({ event }) => event.output }),
        },
        onError: {
          target: 'fallo',
          actions: assign({ error: ({ event }) => event.error }),
        },
      },
    },
    exito: { type: 'final' },
    fallo: { on: { REINTENTAR: 'cargando' } },
  },
})
