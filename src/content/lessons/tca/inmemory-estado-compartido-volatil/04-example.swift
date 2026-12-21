case let .sesionIniciada(sesion):
  state.$sesion.withLock { $0 = sesion }
  return .none

case .cerrarSesionTocado:
  state.$sesion.withLock { $0 = nil }
  return .none
