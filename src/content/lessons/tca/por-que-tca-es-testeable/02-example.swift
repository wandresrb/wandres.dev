func reduce(into state: inout State, action: Action) -> Effect<Action> {
  switch action {
  case .incrementar:
    state.cuenta += 1
    return .none
  case .guardarPulsado:
    return .run { [cuenta = state.cuenta] send in
      try await clienteAPI.guardar(cuenta)
      await send(.guardado)
    }
  }
}
