@Test
func cargaDePerfil() async {
  let store = TestStore(initialState: Perfil.State()) {
    Perfil()
  } withDependencies: {
    $0.api.cargarPerfil = { Usuario(nombre: "Ada") }
  }
  await store.send(.alAparecer) { $0.cargando = true }
  await store.receive(\.perfilCargado) {
    $0.cargando = false
    $0.usuario = Usuario(nombre: "Ada")
  }
}
