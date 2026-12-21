case .refrescarPulsado:
  return .merge(
    .run { send in await send(.perfilRecibido(try await self.api.perfil())) },
    .run { send in await send(.avisosRecibidos(try await self.api.avisos())) }
  )
