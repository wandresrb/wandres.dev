enum CancelID { case ubicacion }

case .alAparecer:
  return .run { send in
    for await posicion in ubicacion.actualizaciones() {
      await send(.nuevaPosicion(posicion))
    }
  }
  .cancellable(id: CancelID.ubicacion, cancelInFlight: true)

case .alDesaparecer:
  return .cancel(id: CancelID.ubicacion)
