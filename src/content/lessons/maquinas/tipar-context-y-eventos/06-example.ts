const maquina = setup({
  types: { context: {} as Contexto, events: {} as Evento },
  actions: {
    // NOMBRADA: event es la union completa, aunque solo se use tras BUSCAR
    guardaConsulta: assign({
      consulta: ({ event }) =>
        event.type === 'BUSCAR' ? event.consulta : '', // hay que comprobar
    }),
  },
}).createMachine({
  context: { consulta: '', resultados: [], intentos: 0, error: null },
  initial: 'inactivo',
  states: {
    inactivo: {
      on: {
        BUSCAR: {
          target: 'buscando',
          // EN LINEA: aqui event ya es el evento BUSCAR, sin comprobar nada
          actions: assign({ consulta: ({ event }) => event.consulta }),
        },
      },
    },
    buscando: {},
  },
})
