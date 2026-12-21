@DependencyClient
struct ClienteEventos {
  var eventos: @Sendable () -> AsyncStream<Evento> = { .never }
}

case .aparecer:
  return .run { send in
    for await evento in cliente.eventos() {
      await send(.evento(evento))
    }
  }
  .cancellable(id: CancelID.suscripcion)
