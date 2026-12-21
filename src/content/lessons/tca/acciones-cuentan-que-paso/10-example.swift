await store.send(.guardarPulsado) { $0.guardando = true }
await store.receive(\.guardadoTerminado.success) {
  $0.guardando = false
  $0.ultimoGuardado = fecha
}
