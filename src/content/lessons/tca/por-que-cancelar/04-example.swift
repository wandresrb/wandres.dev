case let .resultadosRecibidos(texto, items):
  guard texto == state.consulta else { return .none }
  state.resultados = items
  return .none
