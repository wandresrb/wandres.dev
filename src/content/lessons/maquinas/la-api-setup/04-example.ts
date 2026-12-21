import { setup, assign } from 'xstate'

// XState v5: primero se declara el vocabulario, despues se escribe la maquina
const maquina = setup({
  types: {
    context: {} as { usuario: string | null },
    events: {} as { type: 'ENTRAR'; nombre: string },
  },
  actions: {
    asignaUsuario: assign({ usuario: ({ event }) => event.nombre }),
  },
}).createMachine({
  context: { usuario: null },
  initial: 'anonimo',
  states: {
    anonimo: { on: { ENTRAR: { target: 'dentro', actions: 'asignaUsuario' } } },
    dentro: {},
  },
})
