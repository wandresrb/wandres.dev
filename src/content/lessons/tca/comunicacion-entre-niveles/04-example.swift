case let .camino(.element(id: _, action: .resena(.delegate(.autorBloqueado(autorID))))):
  state.autoresBloqueados.insert(autorID)
  return .none
