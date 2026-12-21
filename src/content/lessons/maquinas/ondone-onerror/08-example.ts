onDone: [
  { target: 'vacio', guard: ({ event }) => event.output.length === 0 },
  { target: 'conDatos', actions: assign({ items: ({ event }) => event.output }) },
],
