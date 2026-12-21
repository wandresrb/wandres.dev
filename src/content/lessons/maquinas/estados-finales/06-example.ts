const arranque = createMachine({
  id: 'arranque',
  type: 'parallel',
  states: {
    sesion: {
      initial: 'cargando',
      states: {
        cargando: { on: { SESION_OK: 'lista' } },
        lista: { type: 'final' },
      },
    },
    config: {
      initial: 'cargando',
      states: {
        cargando: { on: { CONFIG_OK: 'lista' } },
        lista: { type: 'final' },
      },
    },
  },
  onDone: { actions: 'arrancarApp' },
})
