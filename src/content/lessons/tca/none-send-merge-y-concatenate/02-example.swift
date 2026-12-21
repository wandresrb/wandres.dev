case let .nombreEditado(texto):
  state.nombre = texto
  state.valido = !texto.isEmpty
  return .none
