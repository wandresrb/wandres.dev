@Test
func elTemporizadorLateUnaVezPorSegundo() async {
  let clock = TestClock()
  let store = TestStore(initialState: Temporizador.State()) {
    Temporizador()
  } withDependencies: {
    $0.continuousClock = clock
  }

  await store.send(.iniciar)
  await clock.advance(by: .seconds(3))
  await store.receive(\.tick) { $0.segundos = 1 }
  await store.receive(\.tick) { $0.segundos = 2 }
  await store.receive(\.tick) { $0.segundos = 3 }
  await store.send(.parar)
}
