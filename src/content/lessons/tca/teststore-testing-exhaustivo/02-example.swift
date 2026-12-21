@Test
func incremento() async {
  let store = TestStore(initialState: Contador.State()) {
    Contador()
  }
  await store.send(.incrementar) {
    $0.cuenta = 1
  }
}
