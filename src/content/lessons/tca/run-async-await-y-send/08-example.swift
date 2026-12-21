return .run { send in
  async let perfil = api.perfil()
  async let ajustes = api.ajustes()
  await send(.cargado(try await perfil, try await ajustes))
}
