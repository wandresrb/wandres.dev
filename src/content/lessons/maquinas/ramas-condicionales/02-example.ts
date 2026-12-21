tipoCliente: {
  on: {
    SIGUIENTE: [
      { target: 'datosFiscales', guard: 'esEmpresa', actions: 'acumular' },
      { target: 'direccion', actions: 'acumular' },
    ],
  },
},
datosFiscales: {
  on: { SIGUIENTE: { target: 'direccion', actions: 'acumular' }, ATRAS: 'tipoCliente' },
},
