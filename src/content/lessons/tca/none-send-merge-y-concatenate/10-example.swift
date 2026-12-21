case .alAparecer:
  return .merge(
    .run { send in await send(.datos(try await cliente.cargar())) },
    .run { send in
      for await n in centro.notificaciones() { await send(.notificacion(n)) }
    }
    .cancellable(id: CancelID.notificaciones),
    .run { send in
      for await _ in clock.timer(interval: .seconds(1)) { await send(.tick) }
    }
    .cancellable(id: CancelID.reloj)
  )
