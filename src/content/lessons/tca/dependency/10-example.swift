let store = TestStore(initialState: Feature.State()) {
  Feature()
} withDependencies: {
  $0.clienteAPI.cargarArticulos = { [.demo] }
  $0.uuid = .incrementing
  $0.continuousClock = ImmediateClock()
}
