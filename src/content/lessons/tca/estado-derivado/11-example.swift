@ObservableState
struct State: Equatable {
  var articulos: IdentifiedArrayOf<Articulo> = []
  var filtro: Filtro = .todos

  @ObservationStateIgnored
  private var visiblesCache: IdentifiedArrayOf<Articulo>?

  var visibles: IdentifiedArrayOf<Articulo> {
    visiblesCache ?? articulos.filter(filtro.admite)
  }

  mutating func recalcularVisibles() {
    visiblesCache = articulos.filter(filtro.admite)
  }
}
