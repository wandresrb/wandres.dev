case .alAparecer:
  guard !state.cargando, state.articulos.isEmpty else { return .none }
  state.cargando = true
  return .run { send in
    await send(.datosRecibidos(try await api.articulos()))
  }
