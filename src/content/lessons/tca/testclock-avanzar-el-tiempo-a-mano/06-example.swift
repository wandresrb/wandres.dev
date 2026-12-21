@Test
func elDebounceFijaSuUmbralPorLosDosLados() async {
  let clock = TestClock()
  let store = TestStore(initialState: Busqueda.State()) {
    Busqueda()
  } withDependencies: {
    $0.continuousClock = clock
    $0.clienteBusqueda.buscar = { _ in [.demo] }
  }

  await store.send(.consultaCambiada("sw")) { $0.consulta = "sw" }
  await clock.advance(by: .milliseconds(299))
  await store.send(.consultaCambiada("swift")) { $0.consulta = "swift" }
  await clock.advance(by: .milliseconds(299))
  await clock.advance(by: .milliseconds(1))
  await store.receive(\.respuesta) { $0.resultados = [.demo] }
}
