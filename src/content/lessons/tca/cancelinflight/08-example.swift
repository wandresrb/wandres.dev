@Test
func soloSobreviveLaUltimaBusqueda() async {
  let llamadas = LockIsolated(0)
  let store = TestStore(initialState: Busqueda.State()) {
    Busqueda()
  } withDependencies: {
    $0.clienteBusqueda.buscar = { _ in
      llamadas.withValue { $0 += 1 }
      return [.demo]
    }
  }
  await store.send(.consultaCambiada("sw")) { $0.consulta = "sw" }
  await store.send(.consultaCambiada("swift")) { $0.consulta = "swift" }
  await store.receive(\.respuesta) { $0.resultados = [.demo] }
}
