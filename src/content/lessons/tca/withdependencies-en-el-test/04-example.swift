@Test
func laBusquedaEnviaElTextoYPintaLosResultados() async {
  let peticiones = LockIsolated<[String]>([])
  let store = TestStore(initialState: Busqueda.State()) {
    Busqueda()
  } withDependencies: {
    $0.clienteAPI.buscar = { texto in
      peticiones.withValue { $0.append(texto) }
      return [.demo]
    }
  }

  await store.send(.buscarPulsado("swift")) { $0.cargando = true }
  await store.receive(\.respuesta) {
    $0.cargando = false
    $0.resultados = [.demo]
  }
  #expect(peticiones.value == ["swift"])
}
