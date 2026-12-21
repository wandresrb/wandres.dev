// En la feature consumidora: no puede escribir, así que informa
case .cerrarSesionPulsado:
  return .send(.delegate(.cierreDeSesionSolicitado))

// En la dueña de la sesión: el único sitio donde el dato cambia
case .ajustes(.delegate(.cierreDeSesionSolicitado)):
  state.$sesion.withLock { $0 = .anonima }
  return .run { _ in await self.credenciales.borrar() }
