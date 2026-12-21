import { assign } from 'xstate'

cargando: {
  invoke: {
    id: 'carga',
    src: 'cargarUsuario',
    input: ({ context }) => ({ id: context.userId }),
    onDone: {
      target: 'exito',
      actions: assign({ usuario: ({ event }) => event.output }),
    },
    onError: {
      target: 'fallo',
      actions: assign({ error: ({ event }) => event.error }),
    },
  },
}
