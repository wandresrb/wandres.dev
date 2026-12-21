Reduce { state, action in
  switch action {
  case let .editor(.presented(.delegate(.documentoGuardado(id)))):
    state.recientes.insert(id, at: 0)
    state.editor = nil
    return .none
  default:
    return .none
  }
}
