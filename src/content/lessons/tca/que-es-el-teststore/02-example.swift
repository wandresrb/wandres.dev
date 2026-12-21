@Test
func minimo() async {
  let store = TestStore(initialState: Contador.State()) {
    Contador()
  } withDependencies: {
    $0.uuid = .incrementing
  }

  await store.send(.incrementar) {
    $0.cuenta = 1
  }
}
