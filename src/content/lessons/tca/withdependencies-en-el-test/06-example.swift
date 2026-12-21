} withDependencies: {
  $0.clienteAPI.buscar = { _ in throw ErrorDeRed.sinConexion }
}
// ...
await store.receive(\.respuesta) {
  $0.cargando = false
  $0.error = .sinConexion
}
