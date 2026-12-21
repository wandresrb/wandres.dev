store.exhaustivity = .off(showSkippedAssertions: true)

await store.send(\.view.pagarPulsado)
// Aviso informativo, no fallo:
//   Un cambio de estado no fue afirmado
//   − $0.procesando = false
//   + $0.procesando = true
//   − $0.telemetria.eventosEnCola = 0
//   + $0.telemetria.eventosEnCola = 1
//
//   Se saltaron acciones recibidas:
//   • .carritoValidado
//   • .telemetria(.enviado)
