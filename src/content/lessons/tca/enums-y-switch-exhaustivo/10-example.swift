Scope(state: \.fila, action: \.fila) { Fila() }

await store.receive(\.resultadosRecibidos.success) {
  $0.items = [.demo]
}
