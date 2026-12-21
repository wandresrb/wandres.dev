// Exhaustivo: una rama de negocio, predecible y con consecuencias
@Test
func rechazaPagoConSaldoInsuficiente() async {
  let store = TestStore(initialState: Pago.State(saldo: 10, importe: 25)) {
    Pago()
  }
  await store.send(\.view.confirmarPulsado) {
    $0.error = .saldoInsuficiente
    $0.procesando = false
  }
}

// No exhaustivo: un camino de usuario, con la garantía al final
@Test
func altaCompletaDejaSesionIniciada() async {
  let store = TestStore(initialState: Alta.State()) {
    Alta()
  } withDependencies: {
    $0.cuentas.crear = { _ in .demo }
  }
  store.exhaustivity = .off

  await store.send(\.datos.correoEscrito, "a@b.c")
  await store.send(\.datos.continuarPulsado)
  await store.send(\.verificacion.codigoEscrito, "123456")
  await store.send(\.verificacion.continuarPulsado)
  await store.receive(\.verificacion.delegate.verificado)

  store.assert { $0.sesion = .demo }
}
