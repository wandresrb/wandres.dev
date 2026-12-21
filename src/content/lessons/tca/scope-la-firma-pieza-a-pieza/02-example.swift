@Reducer
struct Panel {
  @ObservableState
  struct State: Equatable {
    var contador = Contador.State()      // un campo del struct
  }
  enum Action {
    case contador(Contador.Action)       // un caso del enum
  }
  var body: some ReducerOf<Self> {
    Scope(state: \.contador, action: \.contador) {
      Contador()
    }
  }
}
