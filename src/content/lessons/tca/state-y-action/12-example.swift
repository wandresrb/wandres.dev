@ObservableState
struct State: Equatable {
  var carga: Carga = .inicial

  enum Carga: Equatable {
    case inicial
    case cargando
    case cargado([Articulo])
    case fallo(String)
  }
}
