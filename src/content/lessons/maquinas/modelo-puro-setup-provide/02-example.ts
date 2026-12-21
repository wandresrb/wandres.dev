import { setup, assign, fromPromise } from 'xstate'

const maquina = setup({
  types: {
    context: {} as { datos: string | null; error: string | null },
    events: {} as { type: 'CARGA' },
  },
  // el COMO: implementaciones de cada nombre
  actors: {
    cargarDatos: fromPromise(async () => {
      const r = await fetch('/api/datos')
      return r.text()
    }),
  },
  actions: {
    guardaResultado: assign({ datos: ({ event }: any) => event.output }),
    notifica: () => console.log('carga completa'),
  },
}).createMachine({
  // el QUE: estructura pura que solo nombra
  context: { datos: null, error: null },
  initial: 'inactivo',
  states: {
    inactivo: { on: { CARGA: 'cargando' } },
    cargando: {
      invoke: {
        src: 'cargarDatos',                                    // nombre, no implementacion
        onDone: { target: 'exito', actions: ['guardaResultado', 'notifica'] },
        onError: 'error',
      },
    },
    exito: {},
    error: {},
  },
})
