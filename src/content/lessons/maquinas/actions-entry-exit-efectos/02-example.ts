import { setup, assign } from 'xstate'

const puerta = setup({
  types: {
    context: {} as { aperturas: number },
    events: {} as { type: 'ABRE' } | { type: 'CIERRA' },
  },
  actions: {
    contarApertura: assign({ aperturas: ({ context }) => context.aperturas + 1 }), // pura
    avisar: (_, params: { texto: string }) => console.log(params.texto),           // efecto
  },
}).createMachine({
  context: { aperturas: 0 },
  initial: 'cerrada',
  states: {
    cerrada: {
      on: { ABRE: { target: 'abierta', actions: 'contarApertura' } },  // action de transicion
    },
    abierta: {
      entry: { type: 'avisar', params: { texto: 'puerta abierta' } },  // al entrar
      exit: { type: 'avisar', params: { texto: 'puerta cerrada' } },   // al salir
      on: { CIERRA: 'cerrada' },
    },
  },
})
