@Dependency(\.continuousClock) var clock
@Dependency(\.clienteBusqueda) var cliente
private enum CancelID { case busqueda }

case let .consultaCambiada(texto):
  state.consulta = texto
  guard !texto.isEmpty else {
    state.resultados = []
    return .cancel(id: CancelID.busqueda)
  }
  return .run { [texto] send in
    try await clock.sleep(for: .milliseconds(300))
    await send(.respuesta(try await cliente.buscar(texto)))
  }
  .cancellable(id: CancelID.busqueda, cancelInFlight: true)
