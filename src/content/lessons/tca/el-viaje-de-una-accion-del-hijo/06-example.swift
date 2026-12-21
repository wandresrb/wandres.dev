Reduce { state, action in
  switch action {
  case .contador(.respuestaRecibida):
    state.cargando = false      // el padre reacciona a un efecto del hijo
    return .none
  case .contador:
    return .none
  }
}
