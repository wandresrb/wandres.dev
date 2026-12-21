// ANTES: subarbol profundo dentro del padre, con eventos que el padre no usa.
pago: {
  initial: 'tarjeta',
  states: {
    tarjeta: {
      initial: 'datos',
      states: {
        datos: { on: { SIGUIENTE: 'tresDominios' } },
        tresDominios: { on: { OK: 'listo' } },
        listo: { type: 'final' },
      },
    },
  },
}

// DESPUES: el subarbol es una maquina propia con su salida, invocada por el padre.
pago: {
  invoke: {
    src: 'maquinaTarjeta',
    onDone: { target: 'confirmada', actions: 'guardarComprobante' },
    onError: 'rechazado',
  },
  on: { CANCELAR: 'carrito' },
}
