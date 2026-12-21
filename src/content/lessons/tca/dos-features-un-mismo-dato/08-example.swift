case let .perfil(.delegate(.usuarioActualizado(u))):
  state.usuario = u
  state.ajustes.usuario = u        // y a cada uno de los demás interesados
  return .none
