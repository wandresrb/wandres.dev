@ObservableState
struct State: Equatable {
  var filtro: Filtro = .todas
  var filas: IdentifiedArrayOf<Fila.State> = []

  var filasVisibles: IdentifiedArrayOf<Fila.State> {
    switch filtro {
    case .todas:       return filas
    case .pendientes:  return filas.filter { !$0.completada }
    }
  }
}
