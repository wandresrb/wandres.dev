@Test
func editarNombre() async {
  let usuario = Shared(value: Usuario(nombre: "Ada"))
  let store = TestStore(initialState: Perfil.State(usuario: usuario)) {
    Perfil()
  }

  await store.send(.nombreCambiado("Grace")) {
    $0.$usuario.withLock { $0.nombre = "Grace" }
  }
}
