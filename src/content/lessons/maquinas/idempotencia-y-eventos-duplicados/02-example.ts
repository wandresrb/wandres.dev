// Frágil: la segunda entrega del mismo cobro infla el total.
on: {
  COBRO_PARCIAL: {
    actions: assign({ cobrado: ({ context, event }) => context.cobrado + event.importe }),
  },
}

// Robusto: el importe se deriva del conjunto de cobros vistos, sin acumular.
on: {
  COBRO_PARCIAL: {
    guard: ({ context, event }) => !context.cobrosVistos.includes(event.cobroId),
    actions: assign({
      cobrosVistos: ({ context, event }) => [...context.cobrosVistos, event.cobroId],
      cobrado: ({ context, event }) => context.cobrado + event.importe,
    }),
  },
}
