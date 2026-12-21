// Test del hijo: solo verifica que publica el hecho
await store.send(.guardadoConExito(perfil)) {
  $0.guardando = false
}
await store.receive(\.delegate.perfilGuardado)

// Test del padre: inyecta el hecho directamente, sin hijo real
await store.send(.editor(.delegate(.perfilGuardado(perfil)))) {
  $0.filas.actualizar(perfil)
  $0.editor = nil
}
