// DESPUES: v5
const maquina = setup({
  types: { context: {} as Ctx, events: {} as Ev },
  actions: { guardar: assign({ datos: ({ event }) => event.output }) },
  guards: { puedeCargar: ({ context }) => context.permitido },
  actors: {
    traer: fromPromise(async ({ input }: { input: { id: string } }) => {
      const r = await fetch(`/api/${input.id}`)
      return r.json()
    }),
  },
}).createMachine({
  initial: 'inactivo',
  states: {
    inactivo: { on: { IR: { target: 'cargando', guard: 'puedeCargar' } } },
    cargando: {
      invoke: {
        src: 'traer',
        input: ({ context }) => ({ id: context.id }),
        onDone: { actions: 'guardar' },
        onError: 'fallo',
      },
    },
    fallo: {},
  },
})
