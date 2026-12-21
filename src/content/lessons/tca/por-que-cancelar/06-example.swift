case let .consultaCambiada(texto):
  state.consulta = texto
  state.secuencia += 1
  return .run { [texto, n = state.secuencia] send in
    await send(.respuesta(n, try await cliente.buscar(texto)))
  }

case let .respuesta(n, items):
  guard n == state.secuencia else { return .none }
  state.resultados = items
  return .none
