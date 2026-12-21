import { sendTo } from "xstate"

// Por referencia: usas el ActorRef guardado en el context.
const porReferencia = sendTo(
  ({ context }) => context.hijo,
  { type: "SALUDA" },
)

// Por id: util cuando lanzaste al hijo con spawnChild y un id conocido.
const porId = sendTo("carga1", { type: "REINTENTA" })

// El evento puede construirse a partir del contexto y del evento entrante.
const conDatos = sendTo(
  ({ context }) => context.hijo,
  ({ context }) => ({ type: "CONFIGURA", limite: context.limite }),
)
