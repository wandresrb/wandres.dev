import { emit } from "xstate"

// Dentro de la maquina: emite un evento hacia el exterior.
const guardar = emit({ type: "notificacion", texto: "cambios guardados" })

// Fuera, en la UI: te suscribes a ese tipo de evento emitido.
actor.on("notificacion", (evento) => {
  mostrarToast(evento.texto)
})
