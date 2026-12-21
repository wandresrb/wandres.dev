let store = TestStore(initialState: Lista.State()) {
  Lista()
} withDependencies: {
  $0.clienteArticulos.cargar = { [.demo] }   // lo único que este test permite
}
