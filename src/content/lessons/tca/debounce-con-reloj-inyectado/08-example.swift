@Dependency(\.continuousClock) var clock

case .posicionCambiada:
  let ahora = clock.now
  if let ultimo = state.ultimoEnvio, ahora - ultimo < .seconds(1) {
    return .none
  }
  state.ultimoEnvio = ahora
  return .run { send in
    await send(.enviarTelemetria)
  }
