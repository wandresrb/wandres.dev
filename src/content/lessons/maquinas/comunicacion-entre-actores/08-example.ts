import { setup, assign, sendTo } from "xstate"

const hijo = createMachine({
  context: ({ input }) => ({ volverA: input.volverA }),
  on: {
    SUMA: {
      actions: sendTo(
        ({ context }) => context.volverA,
        ({ event }) => ({ type: "RESULTADO", n: event.a + event.b }),
      ),
    },
  },
})

const padre = setup({ actors: { hijo } }).createMachine({
  context: {},
  entry: assign({
    calc: ({ spawn, self }) => spawn("hijo", { input: { volverA: self } }),
  }),
  on: {
    PEDIR: { actions: sendTo(({ context }) => context.calc, { type: "SUMA", a: 2, b: 3 }) },
    RESULTADO: { actions: ({ event }) => console.log("me respondio:", event.n) },
  },
})
