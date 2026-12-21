// En Detalle: escucha al hijo y publica un hecho propio
case let .destino(.presented(.editar(.delegate(.guardado(articulo))))):
  state.articulo = articulo
  state.destino = nil
  return .send(.delegate(.articuloActualizado(articulo)))
