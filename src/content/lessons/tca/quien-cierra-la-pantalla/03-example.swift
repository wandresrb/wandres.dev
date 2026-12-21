// En el padre
case let .destino(.presented(.editar(.delegate(.articuloGuardado(articulo))))):
  state.articulos[id: articulo.id] = articulo
  state.destino = nil                      // cerrar es decisión del padre
  return .none
