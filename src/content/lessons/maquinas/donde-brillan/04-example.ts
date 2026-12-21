// Wizard: los pasos son estados; avanzar es una transicion con guard.
const checkout = setup({
  types: { context: {} as { pagoValido: boolean } },
}).createMachine({
  id: 'checkout',
  initial: 'envio',
  context: { pagoValido: false },
  states: {
    envio: { on: { SIGUIENTE: 'pago' } },
    pago: {
      on: {
        SIGUIENTE: { target: 'revision', guard: ({ context }) => context.pagoValido },
        ATRAS: 'envio',
      },
    },
    revision: { on: { CONFIRMAR: 'hecho', ATRAS: 'pago' } },
    hecho: {},
  },
})
