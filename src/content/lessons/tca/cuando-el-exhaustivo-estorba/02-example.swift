await store.send(\.destination.presented.detalle.guardarPulsado) {
  $0.destination?.detalle?.guardando = true
  $0.destination?.detalle?.errorValidacion = nil
  $0.telemetria.eventosEnCola = 1
  $0.borradorSucio = false
}
await store.receive(\.telemetria.enviado) {
  $0.telemetria.eventosEnCola = 0
}
await store.receive(\.destination.presented.detalle.guardado) {
  $0.destination?.detalle?.guardando = false
}
await store.receive(\.destination.presented.detalle.delegate.guardado) {
  $0.destination = nil
  $0.items[id: idFicha]?.titulo = "Nuevo"
}
