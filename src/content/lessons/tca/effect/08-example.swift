case .alAparecer:
  return .merge(
    .run { send in
      await send(.datosRecibidos(try await cliente.cargarArticulos()))
    },
    .run { send in
      for await _ in clock.timer(interval: .seconds(1)) {
        await send(.tick)
      }
    }
    .cancellable(id: CancelID.reloj)
  )

case .desaparecer:
  return .cancel(id: CancelID.reloj)
