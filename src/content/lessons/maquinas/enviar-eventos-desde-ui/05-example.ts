// La maquina declara el evento con payload y lo recoge con assign
events: {} as { type: "ESCRIBIR"; valor: string } | { type: "GUARDAR" },
// ...
editando: {
  on: {
    ESCRIBIR: { actions: assign({ texto: ({ event }) => event.valor }) },
    GUARDAR: "guardando",
  },
},
