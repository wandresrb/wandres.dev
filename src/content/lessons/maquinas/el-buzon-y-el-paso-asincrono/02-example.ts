// Micro-runtime: la exclusion mutua no se pide, se deduce del bucle.
function correr(comportamiento: Comportamiento) {
  const buzon: Mensaje[] = []
  let ocupado = false

  function planificar() {
    if (ocupado) return
    ocupado = true
    queueMicrotask(() => {
      const mensaje = buzon.shift()
      if (mensaje !== undefined) {
        comportamiento = aplicar(comportamiento, mensaje) // turno completo
      }
      ocupado = false
      if (buzon.length > 0) planificar()
    })
  }

  return (mensaje: Mensaje) => {
    buzon.push(mensaje) // enviar es depositar, nunca ejecutar
    planificar()
  }
}
