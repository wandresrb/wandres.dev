case .empezarAEscuchar:
  return .run { send in
    for await evento in centro.eventos() {
      await send(.llegoEvento(evento))
    }
  }
  .cancellable(id: CancelID.escucha)
