@Test
func borradoConfirmado() async {
  let store = TestStore(initialState: Cuenta.State(perfil: .prueba)) {
    Cuenta()
  } withDependencies: {
    $0.cuentaClient.borrar = { }
  }

  await store.send(.borrarPulsado) {
    $0.alerta = .confirmarBorrado
  }

  await store.send(\.alerta.confirmarBorrado)
  await store.send(\.alerta.dismiss) {
    $0.alerta = nil
  }
}
