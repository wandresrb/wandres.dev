@Test
func alDesaparecerElTemporizadorSeDetiene() async {
  let clock = TestClock()
  let store = TestStore(initialState: Panel.State()) {
    Panel()
  } withDependencies: {
    $0.continuousClock = clock
  }

  await store.send(.aparecer)
  await clock.advance(by: .seconds(1))
  await store.receive(\.tick) { $0.segundos = 1 }

  await store.send(.desaparecer)
  await clock.advance(by: .seconds(5))   // el silencio se afirma no reclamando nada
}
