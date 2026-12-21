private func cargarPerfil() -> Effect<Action> {
  .run { send in
    await send(.perfilRecibido(try await api.perfil()))
  }
}

private var pulsoDeReloj: Effect<Action> {
  .run { send in
    for await _ in clock.timer(interval: .seconds(60)) {
      await send(.minutoCumplido)
    }
  }
}
