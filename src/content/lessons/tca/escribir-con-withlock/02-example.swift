case .nombreCambiado(let nuevo):
  state.$usuario.withLock { $0.nombre = nuevo }
  return .none

case .planMejorado:
  state.$usuario.withLock { usuario in
    usuario.plan = .profesional
    usuario.creditos += 100          // dos campos, una sola sección crítica
  }
  return .none
