// En el hijo: emitir, nunca manejar
case ._internal(.guardadoTerminado(true)):
  state.guardando = false
  return .send(.delegate(.documentoGuardado(state.id)))

case .delegate:
  return .none   // el hijo jamás reacciona a sus propias delegate

// En el padre: manejar, nunca emitir
Scope(state: \.editor, action: \.editor) { Editor() }
Reduce { state, action in
  switch action {
  case let .editor(.delegate(.documentoGuardado(id))):
    state.recientes.insert(id, at: 0)
    state.editor = nil
    return .none
  default:
    return .none
  }
}
