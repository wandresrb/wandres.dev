const maquina = setup({
  types: { context: {} as { id: string; borrador: Borrador | null } },
  actors: { leerPerfil },
  actions: {
    invalidarPerfil: ({ context }) => {
      qc.invalidateQueries({ queryKey: ['perfil', context.id] })
    },
  },
}).createMachine({
  initial: 'revisando',
  context: { id: '', borrador: null },
  states: {
    revisando: {
      invoke: { src: 'leerPerfil', input: ({ context }) => ({ id: context.id }), onDone: 'editando', onError: 'fallo' },
    },
    editando: { on: { GUARDAR: 'guardando' } },
    guardando: {
      invoke: { src: 'guardarPerfil', onDone: { target: 'listo', actions: 'invalidarPerfil' }, onError: 'fallo' },
    },
    listo: { type: 'final' },
    fallo: { on: { REINTENTAR: 'revisando' } },
  },
})
