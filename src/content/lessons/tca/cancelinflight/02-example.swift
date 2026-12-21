private enum CancelID { case busqueda }

case let .consultaCambiada(texto):
  state.consulta = texto
  return .run { [texto] send in
    await send(.respuesta(try await cliente.buscar(texto)))
  }
  .cancellable(id: CancelID.busqueda, cancelInFlight: true)
