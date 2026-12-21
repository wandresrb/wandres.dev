// Un micro-runtime: crear un actor, encolar mensajes y procesarlos en orden.
function crear(comportamiento: Comportamiento) {
  const buzon: Mensaje[] = []
  const self = {
    enviar(msg: Mensaje) {           // depositar en el buzon, nunca ejecutar ya
      buzon.push(msg)
      planificar()
    },
  }
  function planificar() {
    queueMicrotask(() => {
      while (buzon.length) comportamiento(buzon.shift()!, self)  // de a uno
    })
  }
  return self
}
