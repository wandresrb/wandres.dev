@Test
func carga() async {
  let store = TestStore(initialState: Feature.State()) {
    Feature()
  } withDependencies: {
    $0.clienteAPI.cargar = { [.demo] }
  }

  await store.send(.aparecer) {
    $0.cargando = true          // lo que hace la accion del usuario
  }
  await store.receive(\.datosRecibidos) {
    $0.cargando = false          // lo que hace la respuesta del mundo
    $0.items = [.demo]
  }
}
