let store = TestStore(initialState: Listado.State()) {
  Listado()
} withDependencies: {
  $0.clienteAPI.cargar = { [.demo] }
  // No sustituimos $0.clienteAPI.borrar
}
// Si el reducer llama a borrar, el test falla con el nombre del endpoint
