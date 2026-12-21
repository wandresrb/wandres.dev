incierto: {
  invoke: {
    src: 'consultarPorClave',
    input: ({ context }) => ({ clave: context.clave }),
    onDone: [
      { target: 'completado', guard: ({ event }) => event.output.existe, actions: 'guardarRecibo' },
      { target: 'enviando' },
    ],
    onError: { target: 'incierto', reenter: true },
  },
  after: { 3000: { target: 'irresoluble' } },
},
