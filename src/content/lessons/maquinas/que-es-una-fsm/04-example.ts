// el estado es un pliegue (reduce) de los eventos sobre delta
const eventos: Evento[] = ["FETCH", "REJECT", "RETRY", "RESOLVE"]
const estadoFinal = eventos.reduce(transicion, "idle")   // -> "success"
