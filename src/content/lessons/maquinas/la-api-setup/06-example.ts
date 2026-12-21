const conRetardo = setup({
  types: { context: {} as { intentos: number }, events: {} as { type: 'REINTENTAR' } },
  delays: {
    // backoff exponencial calculado desde el context
    esperaReintento: ({ context }) => Math.min(1000 * 2 ** context.intentos, 30_000),
  },
  guards: {
    quedanIntentos: ({ context }) => context.intentos < 5,
  },
}).createMachine({
  context: { intentos: 0 },
  initial: 'esperando',
  states: {
    esperando: {
      after: { esperaReintento: { target: 'reintentando', guard: 'quedanIntentos' } },
    },
    reintentando: {},
  },
})
