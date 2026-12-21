@Test
func carga() async {
  let store = TestStore(initialState: Feature.State()) {
    Feature()
  } withDependencies: {
    $0.clienteAPI.cargar = { [.demo] }
  }
  await store.send(.aparecer) {
    $0.cargando = true
  }
  await store.receive(\.datosRecibidos) {
    $0.cargando = false
    $0.items = [.demo]
  }
}
