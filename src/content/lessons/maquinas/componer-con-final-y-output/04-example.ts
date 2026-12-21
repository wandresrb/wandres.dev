import { setup, assign } from 'xstate'

const alta = setup({
  actors: { verificacion },
}).createMachine({
  id: 'alta',
  initial: 'datos',
  context: { email: '', verificado: false },
  states: {
    datos: {
      on: { ENVIAR: 'verificando' },
    },
    verificando: {
      invoke: {
        src: 'verificacion',
        input: ({ context }) => ({ email: context.email }),
        onDone: {
          target: 'resultado',
          actions: assign({ verificado: ({ event }) => event.output.verificado }),
        },
        onError: 'errorTecnico',
      },
      on: { CANCELAR: 'datos' },
    },
    resultado: {},
    errorTecnico: {},
  },
})
