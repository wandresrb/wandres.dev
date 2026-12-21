// ANTIPATRON: codificar una cantidad como estados finitos
states: {
  intento0: { on: { FALLA: 'intento1' } },
  intento1: { on: { FALLA: 'intento2' } },
  intento2: { on: { FALLA: 'agotado' } },   // ...y asi sin fin
}
// CURA: un solo estado y la cantidad en el context
states: {
  cargando: {
    on: {
      FALLA: {
        target: 'cargando',   // se queda; solo cambia la memoria
        actions: assign({ intentos: ({ context }) => context.intentos + 1 }),
      },
    },
  },
}
