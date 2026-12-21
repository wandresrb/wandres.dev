datos: {
  initial: 'editando',
  states: {
    editando: {},
    invalido: {
      on: { CAMBIO: { target: 'editando', actions: 'limpiarErrores' } },
    },
  },
  on: {
    SIGUIENTE: [
      { target: 'direccion', guard: 'datosValidos', actions: 'acumular' },
      { target: '.invalido', actions: 'anotarErrores' },
    ],
  },
},
