enum CancelID { case busqueda }

case let .consultaCambiada(texto):
  state.consulta = texto
  return .run { send in
    try await clock.sleep(for: .milliseconds(300))
    let r = try await cliente.buscar(texto)
    await send(.resultados(r))
  }
  .cancellable(id: CancelID.busqueda, cancelInFlight: true)
