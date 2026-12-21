case .enviarPulsado:
  state.intentoEnvio = true
  guard state.esValido else { return .none }
  state.enviando = true
  state.errorRemoto = [:]
  return .run { [datos = Alta(state)] send in
    await send(.envioTermino(Result { try await self.api.crearCuenta(datos) }))
  }

case .envioTermino(.success):
  state.enviando = false
  return .send(.delegate(.cuentaCreada))

case let .envioTermino(.failure(error)):
  state.enviando = false
  if let validacion = error as? ErrorDeValidacion {
    state.errorRemoto = validacion.porCampo
  } else {
    state.alerta = AlertState { TextState("No se pudo crear la cuenta") }
  }
  return .none
