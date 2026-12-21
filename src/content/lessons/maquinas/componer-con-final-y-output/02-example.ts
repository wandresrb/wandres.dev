import { setup, assign } from 'xstate'

const verificacion = setup({
  types: {
    input: {} as { email: string },
    context: {} as { email: string; intentos: number },
    output: {} as { verificado: boolean; email: string },
  },
}).createMachine({
  id: 'verificacion',
  context: ({ input }) => ({ email: input.email, intentos: 0 }),
  initial: 'esperandoCodigo',
  states: {
    esperandoCodigo: {
      on: {
        CODIGO_OK: 'verificado',
        CODIGO_MAL: {
          target: 'esperandoCodigo',
          actions: assign({ intentos: ({ context }) => context.intentos + 1 }),
        },
        RENDIRSE: 'abandonado',
      },
    },
    verificado: {
      type: 'final',
      output: ({ context }) => ({ verificado: true, email: context.email }),
    },
    abandonado: {
      type: 'final',
      output: ({ context }) => ({ verificado: false, email: context.email }),
    },
  },
})
