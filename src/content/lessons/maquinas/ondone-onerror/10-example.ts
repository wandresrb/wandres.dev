validando: {
  invoke: {
    src: 'validar',
    input: ({ context }) => ({ datos: context.borrador }),
    onDone: {
      target: 'guardando',
      actions: assign({ validado: ({ event }) => event.output }),
    },
    onError: 'invalido',
  },
},
guardando: {
  invoke: {
    src: 'guardar',
    input: ({ context }) => ({ registro: context.validado }),
    onDone: 'guardado',
    onError: 'errorAlGuardar',
  },
},
