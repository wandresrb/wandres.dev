import { setup, assign, fromPromise } from "xstate"

const maquina = setup({
  actors: {
    cargador: fromPromise(async () => (await fetch("/datos")).json()),
  },
}).createMachine({
  context: { ref: null },
  on: {
    INICIAR: {
      actions: assign({
        // spawn crea el hijo, lo arranca y devuelve su ActorRef.
        ref: ({ spawn }) => spawn("cargador", { id: "carga1" }),
      }),
    },
  },
})
