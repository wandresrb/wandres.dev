@Reducer
struct Listado {
  @ObservableState
  struct State: Equatable {
    var articulos: IdentifiedArrayOf<Articulo> = []
  }
  enum Action {
    case alAparecer
    case articulosRecibidos([Articulo])
  }
  @Dependency(\.apiClient) var apiClient
}
