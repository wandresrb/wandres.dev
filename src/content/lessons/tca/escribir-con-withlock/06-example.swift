case .recargarPerfilPulsado:
  return .run { [id = state.usuario.id] send in
    await send(.perfilLlego(Result { try await self.api.perfil(id) }))
  }

case let .perfilLlego(.success(perfil)):
  state.$usuario.withLock { $0.aplicar(perfil) }   // el reducer escribe
  return .none

case .perfilLlego(.failure):
  state.error = .noSePudoRecargar
  return .none
