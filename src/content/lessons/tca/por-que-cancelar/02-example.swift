case let .consultaCambiada(texto):
  state.consulta = texto
  return .run { send in
    let items = try await cliente.buscar(texto)
    await send(.resultadosRecibidos(items))
  }

case let .resultadosRecibidos(items):
  state.resultados = items
  return .none
