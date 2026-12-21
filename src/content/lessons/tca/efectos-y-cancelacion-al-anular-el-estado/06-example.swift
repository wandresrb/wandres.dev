@Test
func elLatidoMuereConLaEdicion() async {
  let reloj = TestClock()
  let store = TestStore(initialState: Padre.State()) {
    Padre()
  } withDependencies: {
    $0.continuousClock = reloj
  }

  await store.send(.editarTocado) {
    $0.edicion = Edicion.State()
  }
  await store.send(.edicion(.presented(.alAparecer)))
  await reloj.advance(by: .seconds(1))
  await store.receive(\.edicion.presented.latido) {
    $0.edicion?.latidos = 1
  }
  await store.send(.edicion(.dismiss)) {
    $0.edicion = nil
  }
}
