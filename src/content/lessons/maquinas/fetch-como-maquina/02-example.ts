import { setup, fromPromise, assign } from 'xstate'

export const recurso = setup({
  types: {
    context: {} as { id: string; datos: unknown; error: unknown },
    events: {} as { type: 'CARGAR' } | { type: 'REINTENTAR' },
  },
  actors: {
    leer: fromPromise(async ({ input }: { input: { id: string } }) => {
      const res = await fetch(`/api/usuarios/${input.id}`)
      if (!res.ok) throw new Error(String(res.status))
      return res.json()
    }),
  },
}).createMachine({
  initial: 'inactivo',
  context: { id: '', datos: null, error: null },
  states: {
    inactivo: { on: { CARGAR: 'cargando' } },
    cargando: {
      invoke: {
        src: 'leer',
        input: ({ context }) => ({ id: context.id }),
        onDone: { target: 'exito', actions: assign({ datos: ({ event }) => event.output }) },
        onError: { target: 'fallo', actions: assign({ error: ({ event }) => event.error }) },
      },
    },
    exito: { on: { CARGAR: 'cargando' } },
    fallo: { on: { REINTENTAR: 'cargando' } },
  },
})
