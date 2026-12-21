import { setup, sendTo } from "xstate"

const carrito = setup({}).createMachine({
  // Al nacer, localiza a auth por su systemId y guarda su direccion.
  context: ({ system }) => ({ auth: system.get("auth") }),
  on: {
    PAGAR: { actions: sendTo(({ context }) => context.auth, { type: "VERIFICA" }) },
  },
})
