let sesion = Shared(value: Sesion(usuario: nil))
let store = TestStore(initialState: Autenticacion.State(sesion: sesion)) {
  Autenticacion()
}

await store.send(.entrarPulsado)
await store.receive(\.respuestaLogin.success)
#expect(sesion.wrappedValue.usuario?.nombre == "Ada")
