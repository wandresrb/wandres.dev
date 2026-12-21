import { setup, assign, stopChild, type ActorRefFrom } from 'xstate'

const subida = setup({
  types: {
    context: {} as { tareas: Record<string, ActorRefFrom<typeof subirFichero>> },
    events: {} as { type: 'SUBIR'; fichero: File } | { type: 'CANCELAR'; id: string },
    // declara que hijo corresponde a que logic, para tipar snapshot.children
    children: {} as { auditor: 'auditoria' },
  },
  // subirFichero y auditoria son actor logics definidos aparte
  actors: { subirFichero, auditoria },
  actions: {
    lanzarSubida: assign({
      tareas: ({ context, spawn }, params: { fichero: File; id: string }) => ({
        ...context.tareas,
        // spawn conoce el input exigido por subirFichero
        [params.id]: spawn('subirFichero', { id: params.id, input: { fichero: params.fichero } }),
      }),
    }),
  },
}).createMachine({
  context: { tareas: {} },
  invoke: { src: 'auditoria', id: 'auditor' },
  on: {
    SUBIR: {
      actions: {
        type: 'lanzarSubida',
        params: ({ event }) => ({ fichero: event.fichero, id: crypto.randomUUID() }),
      },
    },
    CANCELAR: { actions: stopChild(({ context, event }) => context.tareas[event.id]) },
  },
})
