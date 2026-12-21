case .guardarPulsado:
  guard !state.nombre.isEmpty else {
    state.alerta = .nombreObligatorio
    return .none
  }
  state.guardando = true
  return .run { [perfil = state.perfil] send in
    await send(.guardadoTerminado(Result { try await api.guardar(perfil) }))
  }
