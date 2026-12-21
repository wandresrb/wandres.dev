await store.send(.cargar) { $0.cargando = true }
await store.receive(\.respuesta) { $0.error = .sinConexion }

store.dependencies.clienteAPI.buscar = { _ in [.demo] }

await store.send(.reintentar) { $0.cargando = true }
await store.receive(\.respuesta) {
  $0.error = nil
  $0.resultados = [.demo]
}
