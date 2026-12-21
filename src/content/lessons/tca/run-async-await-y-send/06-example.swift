case .guardarPulsado:
  let borrador = state.borrador        // copia el valor antes de cruzar
  state.guardando = true
  return .run { send in
    try await api.guardar(borrador)
    await send(.guardado)
  }
