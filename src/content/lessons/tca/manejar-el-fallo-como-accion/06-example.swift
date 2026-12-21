case let .respuesta(resultado):
  state.cargando = false
  switch resultado {
  case let .success(articulos):
    state.articulos = articulos
    state.fallo = nil
  case let .failure(fallo):
    state.fallo = fallo
  }
  return .none
