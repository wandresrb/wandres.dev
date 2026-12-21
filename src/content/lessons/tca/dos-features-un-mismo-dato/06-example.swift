case .editarPulsado:
  state.destino = .editor(Editor.State(usuario: state.usuario))   // copia de ahora
  return .none
