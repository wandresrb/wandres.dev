const flujo = createMachine({
  id: 'flujo',
  initial: 'trabajando',
  states: {
    trabajando: {
      initial: 'paso1',
      states: {
        paso1: { on: { SIGUIENTE: 'paso2' } },
        paso2: { on: { SIGUIENTE: 'fin' } },
        fin: { type: 'final' },
      },
      onDone: 'terminado',
    },
    terminado: {
      type: 'final',
    },
  },
})
