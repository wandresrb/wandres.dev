case .guardarPulsado:
  state.guardando = true
  state.pulsaciones += 1        // linea nueva, aparentemente inofensiva
  return .run { send in
    await send(.guardado(try await api.guardar(state.borrador)))
  }
