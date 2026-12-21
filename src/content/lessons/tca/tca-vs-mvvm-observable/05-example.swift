@Test func rebotarYResponder() async {
  let reloj = TestClock()
  let store = TestStore(initialState: Buscador.State()) {
    Buscador()
  } withDependencies: {
    $0.continuousClock = reloj
    $0.api.buscar = { _ in [Item(id: 1, nombre: "flan")] }
  }
  await store.send(.consultaCambiada("fl")) {
    $0.consulta = "fl"
    $0.cargando = true
  }
  await reloj.advance(by: .milliseconds(300))
  await store.receive(\.respuesta) {
    $0.cargando = false
    $0.resultados = [Item(id: 1, nombre: "flan")]
  }
}
