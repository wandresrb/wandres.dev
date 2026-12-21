import { sendParent } from "xstate"

// Dentro de la maquina hija: avisa al padre de que ha terminado.
const hijo = createMachine({
  initial: "trabajando",
  states: {
    trabajando: {
      on: { LISTO: { actions: sendParent({ type: "HIJO_TERMINO" }) } },
    },
  },
})
