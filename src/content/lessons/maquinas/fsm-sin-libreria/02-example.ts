type Estado = "idle" | "loading" | "success" | "error"
type Evento = { type: "FETCH" } | { type: "RESOLVE" } | { type: "REJECT" } | { type: "RETRY" }

function transicion(estado: Estado, evento: Evento): Estado {
  switch (estado) {
    case "idle":
      return evento.type === "FETCH" ? "loading" : estado
    case "loading":
      if (evento.type === "RESOLVE") return "success"
      if (evento.type === "REJECT") return "error"
      return estado
    case "error":
      return evento.type === "RETRY" ? "loading" : estado
    case "success":
      return estado   // estado terminal: ningun evento lo mueve
  }
}
