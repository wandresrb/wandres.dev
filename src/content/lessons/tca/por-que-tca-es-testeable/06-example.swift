// El mismo test en TCA: sin protocolo falso, sin mock, sin espera
await store.send(.aparecer) { $0.cargando = true }
await store.receive(\.datosRecibidos) {
  $0.cargando = false
  $0.items = [.demo]
}
