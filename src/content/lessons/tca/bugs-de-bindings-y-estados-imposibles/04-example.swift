@Reducer
struct Inventario {
  @Reducer
  enum Destino {
    case detalle(DetalleItem)
    case formulario(FormularioItem)
    case alerta(AlertState<Action.Alerta>)
  }

  @ObservableState
  struct State: Equatable {
    var items: IdentifiedArrayOf<Item> = []
    @Presents var destino: Destino.State?
  }

  enum Action {
    case filaTocada(Item.ID)
    case borrarTocado(Item.ID)
    case destino(PresentationAction<Destino.Action>)
    enum Alerta: Equatable { case confirmarBorrado(Item.ID) }
  }

  var body: some ReducerOf<Self> {
    Reduce { state, action in
      switch action {
      case let .filaTocada(id):
        guard let item = state.items[id: id] else { return .none }
        state.destino = .detalle(DetalleItem.State(item: item))
        return .none

      case let .borrarTocado(id):
        state.destino = .alerta(.confirmarBorrado(de: id))
        return .none

      case let .destino(.presented(.alerta(.confirmarBorrado(id)))):
        state.items.remove(id: id)
        return .none

      case .destino:
        return .none
      }
    }
    .ifLet(\.$destino, action: \.destino)
  }
}
