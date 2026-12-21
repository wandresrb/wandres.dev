@Test
func elAltaCompletaTerminaConLaCuentaCreada() async {
  let store = TestStore(initialState: Alta.State()) {
    Alta()
  } withDependencies: {
    // El tiempo es un peaje del camino, no el objeto de estudio
    $0.continuousClock = ImmediateClock()
    $0.clienteAPI.crearCuenta = { _ in .demo }
  }

  await store.send(.correoIntroducido("ada@ejemplo.dev")) { $0.correo = "ada@ejemplo.dev" }
  await store.receive(\.validado) { $0.paso = .credenciales }
  await store.send(.continuarPulsado)
  await store.receive(\.cuentaCreada) { $0.cuenta = .demo }
}
