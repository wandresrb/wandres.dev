pago: {
  initial: 'validando',
  states: {
    validando: {
      on: {
        RECHAZAR: 'rechazado',        // hermano: se resuelve dentro de pago
        DETALLE: '.tresDominios',     // punto inicial: descendiente propio
        CANCELAR: '#compra.carrito',  // identificador absoluto: sale del compuesto
      },
      initial: 'basica',
      states: {
        basica: {},
        tresDominios: {},
      },
    },
    rechazado: {},
  },
  on: { EXPIRAR: 'carrito' },         // declarada en el padre: carrito ES su hermano
}
