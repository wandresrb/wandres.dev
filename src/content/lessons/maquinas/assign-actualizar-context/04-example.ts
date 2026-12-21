// forma por objeto: un asignador independiente por propiedad
actions: assign({
  cuenta: ({ context, event }) => context.cuenta + event.por,
  historial: ({ context }) => [...context.historial, context.cuenta],
})
