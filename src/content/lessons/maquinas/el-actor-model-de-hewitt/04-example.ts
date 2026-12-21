// Un actor en pseudocodigo: estado privado y un buzon que procesa de a uno.
type Mensaje =
  | { tipo: "incrementar" }
  | { tipo: "leer"; responder: Actor }

function contador() {
  let valor = 0                         // estado privado, invisible desde fuera
  return (msg: Mensaje) => {             // se procesa un mensaje cada vez
    if (msg.tipo === "incrementar") valor += 1
    if (msg.tipo === "leer") enviar(msg.responder, { valor })
  }
}
