case let .editor(.delegate(.perfilGuardado(perfil))):
  state.filas.actualizar(perfil)
  state.editor = nil
  return .none

case .editor(.delegate(.edicionDescartada)):
  state.editor = nil
  return .none

case .editor:
  return .none                              // el resto no es asunto del padre
