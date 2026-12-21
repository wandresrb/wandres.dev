var extra: Effect<Action> = .none
if state.debeSincronizar {
  extra = .run { send in
    try await sincronizador.sincronizar()
    await send(.sincronizado)
  }
}
return .merge(.run { send in await send(.listo) }, extra)
