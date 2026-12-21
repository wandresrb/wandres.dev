import { setup, assign, stopChild } from 'xstate'

export const lista = setup({
  types: {
    context: {} as { filas: Fila[]; editores: Record<string, ActorRefEditor> },
    events: {} as { type: 'EDITAR'; id: string } | { type: 'CERRAR'; id: string },
  },
  actors: { editor: editorDeFila },
}).createMachine({
  context: { filas: [], editores: {} },
  on: {
    EDITAR: {
      actions: assign(({ context, event, spawn }) => {
        if (context.editores[event.id]) return {}
        const fila = context.filas.find((f) => f.id === event.id)
        const ref = spawn('editor', { id: `editor-${event.id}`, input: { fila } })
        return { editores: { ...context.editores, [event.id]: ref } }
      }),
    },
    CERRAR: {
      actions: [
        stopChild(({ event }) => `editor-${event.id}`),
        assign(({ context, event }) => {
          const resto = { ...context.editores }
          delete resto[event.id]
          return { editores: resto }
        }),
      ],
    },
  },
})
