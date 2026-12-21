comprobando: {
  invoke: {
    src: 'correoLibre',
    input: ({ context }) => ({ email: context.datos.email }),
    onDone: [
      { target: '#alta.direccion', guard: ({ event }) => event.output.libre },
      { target: 'invalido', actions: 'anotarCorreoOcupado' },
    ],
    onError: { target: 'invalido', actions: 'anotarFalloDeRed' },
  },
  on: { CAMBIO: 'editando' },
},
