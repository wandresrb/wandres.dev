type Estado = "idle" | "loading" | "success" | "error"
type Evento = "FETCH" | "RESOLVE" | "REJECT" | "RETRY"

// delta: Estado x Evento -> Estado  (la funcion de transicion)
type Transicion = (estado: Estado, evento: Evento) => Estado
