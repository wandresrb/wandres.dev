// ANTES: v4
const maquina = createMachine(
  {
    schema: { context: {} as Ctx, events: {} as Ev },
    tsTypes: {} as import('./maquina.typegen').Typegen0,
    initial: 'inactivo',
    states: {
      inactivo: { on: { IR: { target: 'cargando', cond: 'puedeCargar' } } },
      cargando: {
        invoke: { src: 'traer', onDone: { actions: 'guardar' }, onError: 'fallo' },
      },
      fallo: {},
    },
  },
  {
    actions: { guardar: assign({ datos: (_, e) => e.data }) },
    guards: { puedeCargar: (c) => c.permitido },
    services: { traer: (c) => fetch(`/api/${c.id}`).then((r) => r.json()) },
  },
)
