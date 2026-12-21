return .run { send in
  var espera = Duration.seconds(1)
  while !Task.isCancelled {
    do {
      for try await mensaje in socket.mensajes() {
        await send(.mensaje(mensaje))
        espera = .seconds(1)
      }
    } catch {
      await send(.conexionPerdida)
    }
    try await clock.sleep(for: espera)
    espera = min(espera * 2, .seconds(30))
  }
}
.cancellable(id: CancelID.socket)
