@ObservableState
struct State: Equatable {
  var carga: Carga = .noSolicitada

  @CasePathable
  enum Carga: Equatable {
    case noSolicitada
    case cargando
    case cargada(IdentifiedArrayOf<Articulo>)
    case fallida(MensajeError)
  }
}
