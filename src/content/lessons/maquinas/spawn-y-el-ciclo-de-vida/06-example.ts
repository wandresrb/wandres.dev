import { setup, assign, stopChild } from "xstate"

const supervisor = setup({
  actors: { trabajador },
}).createMachine({
  context: { refs: [] as ActorRef[] },
  initial: "activo",
  states: {
    activo: {
      entry: assign({
        refs: ({ spawn }) => [
          spawn("trabajador", { id: "t1" }),
          spawn("trabajador", { id: "t2" }),
        ],
      }),
      on: { TERMINAR: "cerrado" },
    },
    cerrado: {
      entry: [stopChild("t1"), stopChild("t2")],   // limpieza explicita
      type: "final",
    },
  },
})
