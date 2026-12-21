@Test
func temporizador() async {
  let reloj = TestClock()
  let store = TestStore(initialState: Temporizador.State()) {
    Temporizador()
  } withDependencies: {
    $0.continuousClock = reloj
  }

  await store.send(.iniciar)
  await reloj.advance(by: .seconds(1))
  await store.receive(\.tick) { $0.segundos = 1 }
  await store.send(.parar)          // sin esto: fallo por efecto en vuelo
}
