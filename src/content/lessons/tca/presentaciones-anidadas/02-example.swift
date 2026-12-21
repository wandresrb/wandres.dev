@Reducer
struct Inventario {
  @Reducer
  enum Destino {
    case detalle(Detalle)
  }

  @ObservableState
  struct State: Equatable {
    var articulos: IdentifiedArrayOf<Articulo> = []
    @Presents var destino: Destino.State?
  }

  enum Action {
    case articuloPulsado(Articulo.ID)
    case destino(PresentationAction<Destino.Action>)
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .articuloPulsado(id):
        guard let articulo = state.articulos[id: id] else { return .none }
        state.destino = .detalle(Detalle.State(articulo: articulo))
        return .none

      case let .destino(.presented(.detalle(.delegate(.articuloActualizado(articulo))))):
        state.articulos[id: articulo.id] = articulo
        return .none

      case .destino: return .none
      }
    }
    .ifLet(\.$destino, action: \.destino)
  }
}
