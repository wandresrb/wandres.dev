case .alAparecer:
  return .run { send in
    for await notificacion in centro.mensajes() {
      await send(.mensajeRecibido(notificacion))
    }
  }
  .cancellable(id: CancelID.escucha, cancelInFlight: true)
