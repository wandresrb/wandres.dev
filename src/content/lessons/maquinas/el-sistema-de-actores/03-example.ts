import { assign, sendTo } from "xstate"

// Un hijo se registra con systemId al ser creado: ahora es descubrible.
const registrar = assign({
  auth: ({ spawn }) => spawn("autenticacion", { systemId: "auth" }),
})

// Cualquier actor del sistema lo encuentra por su nombre, sin tener su referencia.
const cerrarSesion = sendTo(
  ({ system }) => system.get("auth"),
  { type: "LOGOUT" },
)
