const registro = createMachine({
  id: 'registro',
  initial: 'formulario',
  states: {
    formulario: {
      initial: 'datos',
      states: {
        datos: { on: { SIGUIENTE: 'plan' } },
        plan: { on: { SIGUIENTE: 'revision' } },
        revision: { on: { CONFIRMAR: 'listo' } },
        listo: { type: 'final' },
      },
      onDone: 'bienvenida',
    },
    bienvenida: { type: 'final' },
  },
})
