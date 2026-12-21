// Caso mínimo de descarte: si esto compila, el entorno está sano
@Reducer
struct Sonda {
  @ObservableState
  struct State: Equatable { var x = 0 }
  enum Action { case toco }
  var body: some ReducerOf<Self> {
    Reduce { state, action in
      state.x += 1
      return .none
    }
  }
}
