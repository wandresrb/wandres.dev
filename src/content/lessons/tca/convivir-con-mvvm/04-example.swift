@Reducer
struct Pedidos {
  @ObservableState
  struct State: Equatable {
    @Presents var editorLegado: EditorSemilla?
  }
  @ObservableState
  struct EditorSemilla: Equatable, Identifiable {
    let id: UUID
    var pedido: Pedido
  }
  enum Action {
    case editarPulsado(Pedido)
    case editorLegado(PresentationAction<EditorAccion>)
    enum EditorAccion: Equatable { case guardo(Pedido), cancelo }
  }
  var body: some ReducerOf<Self> {
    Reduce { estado, accion in ... }
      .ifLet(\.$editorLegado, action: \.editorLegado)
  }
}
