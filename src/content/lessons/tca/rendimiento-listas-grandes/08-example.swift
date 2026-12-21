enum CancelID { case pagina }

case let .filaAparecio(id):
  guard id == state.filas.last?.id, !state.cargando else { return .none }
  state.cargando = true
  return .run { [cursor = state.cursor] send in
    await send(.paginaLlego(try await self.api.pagina(cursor)))
  }
  .cancellable(id: CancelID.pagina, cancelInFlight: true)

case let .paginaLlego(pagina):
  state.cargando = false
  state.cursor = pagina.siguienteCursor
  for elemento in pagina.elementos {
    state.filas.updateOrAppend(Fila.State(elemento))  // sin duplicados, por id
  }
  return .none
