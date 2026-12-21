let store = TestStore(initialState: Perfil.State()) {
  Perfil()
} withDependencies: {
  $0.api.perfil = { .ejemplo }        // el unico trozo de mundo permitido
}

await store.send(.aparecio) { $0.cargando = true }
await store.receive(\.respuesta.success) {
  $0.cargando = false
  $0.usuario = .ejemplo
}
