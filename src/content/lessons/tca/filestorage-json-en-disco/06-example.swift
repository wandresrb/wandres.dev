case let .notaEditada(id, cuerpo):
  state.$notas.withLock { $0[id: id]?.cuerpo = cuerpo }
  return .none
