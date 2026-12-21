@Test
func busquedaConDebounceYError() async {
  let reloj = TestClock()
  let store = TestStore(initialState: Buscador.State()) {
    Buscador()
  } withDependencies: {
    $0.continuousClock = reloj
    $0.clienteBusqueda.buscar = { termino in
      guard termino == "swift" else { throw ErrorDeRed.caido }
      return [.demo]
    }
  }

  // 1. El usuario escribe: el estado cambia, nada se dispara todavia
  await store.send(.terminoCambio("swi")) { $0.termino = "swi" }
  await store.send(.terminoCambio("swift")) { $0.termino = "swift" }

  // 2. Pasa el debounce: solo entonces arranca la peticion
  await reloj.advance(by: .milliseconds(300))
  await store.receive(\.busquedaIniciada) { $0.cargando = true }

  // 3. El mundo responde y el estado se cierra
  await store.receive(\.resultados) {
    $0.cargando = false
    $0.items = [.demo]
  }
}
