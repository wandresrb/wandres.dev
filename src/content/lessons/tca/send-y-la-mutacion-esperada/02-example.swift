@Test
func incremento() async {
  let store = TestStore(initialState: Contador.State(cuenta: 0)) {
    Contador()
  }

  await store.send(.incrementar) {
    $0.cuenta = 1        // predicción: partiendo de 0, debe quedar en 1
  }
  await store.send(.incrementar) {
    $0.cuenta = 2        // el punto de partida es ahora el estado ya avanzado
  }
}
