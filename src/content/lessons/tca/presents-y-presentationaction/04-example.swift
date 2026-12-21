case let .detalle(.presented(.delegate(.articuloGuardado(articulo)))):
  state.articulos[id: articulo.id] = articulo
  return .none

case .detalle(.dismiss):
  return .none                      // ifLet ya ha puesto el hueco a nil

case .detalle:
  return .none                      // el interior del hijo no es asunto del padre
