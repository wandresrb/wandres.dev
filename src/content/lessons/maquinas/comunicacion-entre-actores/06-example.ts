import { assign } from "xstate"

// El padre pasa SU PROPIA referencia al hijo por input.
const crear = assign({
  hijo: ({ spawn, self }) =>
    spawn("trabajador", { input: { volverA: self } }),
})

// El hijo lee input.volverA y le responde con sendTo, no con sendParent.
const responder = sendTo(
  ({ context }) => context.volverA,
  { type: "HIJO_TERMINO" },
)
