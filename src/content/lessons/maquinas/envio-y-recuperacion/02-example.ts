revision: {
  entry: 'asegurarClaveIdempotencia',
  on: { CONFIRMAR: 'enviando', ATRAS: 'pago.hist' },
},
enviando: {
  invoke: {
    src: 'enviarAlta',
    input: ({ context }) => ({ datos: context.datos, clave: context.clave }),
    onDone: { target: 'completado', actions: 'guardarRecibo' },
    onError: [
      { target: 'incierto', guard: 'fueTiempoDeEspera' },
      { target: 'fallido', actions: 'guardarError' },
    ],
  },
},
fallido: { on: { REINTENTAR: 'enviando', CANCELAR: 'abandonado' } },
completado: { type: 'final', output: ({ context }) => ({ recibo: context.recibo }) },
