case .articulosRecibidos(let articulos):
  state.carga = .cargada(IdentifiedArrayOf(uniqueElements: articulos))
  return .none

case .fallo(let error):
  state.carga = .fallida(MensajeError(error))
  return .none
