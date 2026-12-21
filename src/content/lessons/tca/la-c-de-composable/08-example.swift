@ObservableState
struct State: Equatable {
  var filas: IdentifiedArrayOf<Fila.State> = []
}
enum Action {
  case filas(IdentifiedActionOf<Fila>)
}
var body: some ReducerOf<Self> {
  Reduce { state, action in return .none }
  .forEach(\.filas, action: \.filas) {
    Fila()
  }
}
