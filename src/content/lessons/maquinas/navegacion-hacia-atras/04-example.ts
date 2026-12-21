pago: {
  initial: 'metodo',
  states: {
    metodo: { on: { ELEGIR: 'tarjeta' } },
    tarjeta: {
      initial: 'numero',
      states: {
        numero: { on: { CONTINUAR: 'titular' } },
        titular: { on: { ATRAS: 'numero' } },
      },
      on: { CAMBIAR_METODO: 'metodo' },
    },
    hist: { type: 'history', history: 'deep', target: 'metodo' },
  },
  on: { SIGUIENTE: 'revision', ATRAS: 'direccion' },
},
revision: {
  on: { ATRAS: 'pago.hist', CONFIRMAR: 'enviando' },
},
