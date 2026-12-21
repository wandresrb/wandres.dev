case let .temaElegido(tema):
  state.$tema.withLock { $0 = tema }
  return .none

case .bienvenidaCompletada:
  state.$vioLaBienvenida.withLock { $0 = true }
  return .none
