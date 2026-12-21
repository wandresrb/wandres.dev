// Antes: dos estados que ningun evento distingue.
cargandoPrimeraVez: { invoke: { src: 'leer', onDone: 'listo' } },
recargando:         { invoke: { src: 'leer', onDone: 'listo' } },

// Despues: un estado, y la distincion donde siempre debio estar.
cargando: {
  entry: assign({ esPrimera: ({ context }) => context.datos === null }),
  invoke: { src: 'leer', onDone: 'listo' },
},
