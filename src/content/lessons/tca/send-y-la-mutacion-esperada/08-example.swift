await store.send(.cargarPulsado) {
  // a propósito incompleta
  $0.cargando = true
}

// El TestStore falla e imprime algo así:
//   − $0.intentos = 0
//   + $0.intentos = 1
//   − $0.mensajeError = "algo"
//   + $0.mensajeError = nil
