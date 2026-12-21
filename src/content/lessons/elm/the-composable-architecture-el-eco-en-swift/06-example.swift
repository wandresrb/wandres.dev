@Test
func pideElDatoYLoGuarda() async {
  let store = TestStore(initialState: Contador.State()) {
    Contador()
  } withDependencies: {
    $0.apiCliente.hecho = { n in "El numero \(n) tiene historia" }
  }

  await store.send(.pedirDato) {
    $0.cargando = true
  }
  await store.receive(\.datoRecibido.success) {
    $0.cargando = false
    $0.hecho = "El numero 0 tiene historia"
  }
}
