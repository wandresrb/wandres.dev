import { fromCallback, fromTransition } from "xstate"

// fromCallback: un reloj que emite un TIC cada segundo hacia quien lo escuche.
const reloj = fromCallback(({ sendBack }) => {
  const id = setInterval(() => sendBack({ type: "TIC" }), 1000)
  return () => clearInterval(id)         // limpieza al detener el actor
})

// fromTransition: un contador que es solo un reducer puro.
const contador = fromTransition(
  (estado, evento) => {
    if (evento.type === "SUMAR") return { total: estado.total + 1 }
    return estado
  },
  { total: 0 },                          // estado inicial
)
