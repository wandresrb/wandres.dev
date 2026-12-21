@Reducer
struct Inventario {
  @Reducer
  enum Destino {
    case detalle(DetalleItem)
    case anadir(FormularioItem)
  }
  @ObservableState
  struct State: Equatable {
    var items: IdentifiedArrayOf<Item> = []
    @Presents var destino: Destino.State?
  }
  enum Action {
    case anadirTocado
    case filaTocada(Item.ID)
    case destino(PresentationAction<Destino.Action>)
  }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case .anadirTocado:
        state.destino = .anadir(FormularioItem.State())
        return .none
      case let .filaTocada(id):
        state.destino = state.items[id: id].map { .detalle(DetalleItem.State(item: $0)) }
        return .none
      case .destino:
        return .none
      }
    }
    .ifLet(\.$destino, action: \.destino)
  }
}
