// ANTIPATRÓN: el padre depende de un detalle interno del hijo
case .editor(.respuestaGuardado(.success)):
  state.editor = nil
  return .none
