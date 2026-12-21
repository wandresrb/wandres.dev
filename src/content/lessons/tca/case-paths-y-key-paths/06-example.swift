@Reducer
struct AppFeature {
  @ObservableState
  struct State: Equatable {
    var contador = Contador.State()
    @Presents var hoja: Hoja.State?
    var filas: IdentifiedArrayOf<Fila.State> = []
  }

  enum Action {
    case contador(Contador.Action)
    case hoja(PresentationAction<Hoja.Action>)
    case filas(IdentifiedActionOf<Fila>)
  }

  var body: some ReducerOf<Self> {
    Scope(state: \.contador, action: \.contador) {
      Contador()
    }
    Reduce { state, action in
      return .none
    }
    .ifLet(\.$hoja, action: \.hoja) {
      Hoja()
    }
    .forEach(\.filas, action: \.filas) {
      Fila()
    }
  }
}
