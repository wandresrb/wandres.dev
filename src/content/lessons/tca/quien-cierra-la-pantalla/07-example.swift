case .cerrarPulsado:
  guard state.hayCambiosSinGuardar else {
    return .run { _ in await self.dismiss() }
  }
  state.alerta = AlertState {
    TextState("Descartar los cambios")
  } actions: {
    ButtonState(role: .destructive, action: .descartar) { TextState("Descartar") }
    ButtonState(role: .cancel) { TextState("Seguir editando") }
  }
  return .none

case .alerta(.presented(.descartar)):
  return .run { _ in await self.dismiss() }
