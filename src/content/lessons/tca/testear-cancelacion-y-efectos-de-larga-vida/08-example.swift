@Test
func elStreamEntregaSusEventosEnOrden() async {
  let (stream, continuacion) = AsyncStream.makeStream(of: Evento.self)
  let store = TestStore(initialState: Panel.State()) {
    Panel()
  } withDependencies: {
    $0.clienteEventos.eventos = { stream }
  }

  await store.send(.aparecer)

  continuacion.yield(.conectado)
  await store.receive(\.evento.conectado) { $0.estado = .conectado }

  continuacion.yield(.mensaje("hola"))
  await store.receive(\.evento.mensaje) { $0.mensajes = ["hola"] }

  continuacion.finish()
  await store.finish()
}
